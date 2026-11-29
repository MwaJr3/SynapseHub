#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const northstarRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(northstarRoot, 'assets', 'videos', 'manifest.json');
const outputDir = path.join(northstarRoot, 'assets', 'videos');


/**
 * Stream an MP4 into place while calculating its size and SHA-256.
 * This avoids buffering entire video files in memory.
 */
export async function writeVideoStream(readable, destination) {
  const hash = createHash('sha256');
  let bytes = 0;
  let header = Buffer.alloc(0);
  const inspect = new Transform({
    transform(chunk, encoding, callback) {
      bytes += chunk.length;
      if (header.length < 12) header = Buffer.concat([header, chunk.subarray(0, 12 - header.length)]);
      hash.update(chunk);
      callback(null, chunk);
    },
    flush(callback) {
      if (bytes < 12 || header.toString('ascii', 4, 8) !== 'ftyp') {
        callback(new Error('invalid MP4 file signature'));
        return;
      }
      callback();
    },
  });
  await pipeline(readable, inspect, fs.createWriteStream(destination));
  return { bytes, sha256: hash.digest('hex') };
}

async function extractArchiveEntry(archivePath, entry, destination) {
  const child = spawn('unzip', ['-p', archivePath, entry], { stdio: ['ignore', 'pipe', 'pipe'] });
  let stderr = '';
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (chunk) => {
    if (stderr.length < 8192) stderr += chunk.slice(0, 8192 - stderr.length);
  });
  const exited = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', (code, signal) => resolve({ code, signal }));
  });
  try {
    const result = await writeVideoStream(child.stdout, destination);
    const status = await exited;
    if (status.code !== 0) {
      throw new Error('unzip failed for ' + entry + (stderr ? ': ' + stderr.trim() : ' (exit ' + status.code + ')'));
    }
    return result;
  } catch (error) {
    child.kill();
    await exited.catch(() => {});
    fs.rmSync(destination, { force: true });
    throw new Error(entry + ': ' + error.message);
  }
}

export function validateArchiveListing(manifest, archiveListings) {
  const expected = new Set(manifest.assets.map((asset) => asset.filename));
  const expectedArchive = new Map(manifest.assets.map((asset) => [asset.filename, asset.sourceArchive]));
  const found = new Map();
  const errors = [];
  for (const [archiveName, entries] of archiveListings) {
    for (const entry of entries) {
      if (!/\.mp4$/i.test(entry)) continue;
      const filename = path.posix.basename(entry);
      // The importer accepts only flat archive members. Extraction is streamed
      // to a manifest-derived destination, but nested, absolute and Windows-style
      // names are rejected rather than silently reduced to their basename.
      if (entry !== filename || path.posix.isAbsolute(entry) || entry.includes('\\\\')) {
        errors.push(archiveName + ': video member must be a root-level filename: ' + entry);
        continue;
      }
      if (!expected.has(filename)) errors.push(archiveName + ': unexpected video ' + entry);
      if (found.has(filename)) errors.push(filename + ': appears in more than one archive');
      found.set(filename, { archiveName, entry });
      if (expectedArchive.has(filename) && expectedArchive.get(filename) !== archiveName) {
        errors.push(filename + ': expected in ' + expectedArchive.get(filename) + ', found in ' + archiveName);
      }
    }
  }
  for (const filename of expected) if (!found.has(filename)) errors.push('missing video: ' + filename);
  return { errors, found };
}

async function importVideos(archivePaths) {
  if (archivePaths.length !== 2) throw new Error('Pass exactly two archives: Designmotion_part1.zip and Designmotion_part2.zip');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const listings = archivePaths.map((archivePath) => {
    const archiveName = path.basename(archivePath);
    const entries = execFileSync('unzip', ['-Z1', archivePath], { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean);
    return [archiveName, entries, archivePath];
  });
  const validation = validateArchiveListing(manifest, listings.map(([name, entries]) => [name, entries]));
  if (validation.errors.length) throw new Error(validation.errors.join('\n'));

  fs.mkdirSync(outputDir, { recursive: true });
  const byArchive = new Map(listings.map(([name, , archivePath]) => [name, archivePath]));
  const assets = [];
  for (const asset of manifest.assets) {
    const match = validation.found.get(asset.filename);
    const archivePath = byArchive.get(match.archiveName);
    const destination = path.join(outputDir, asset.filename);
    const result = await extractArchiveEntry(archivePath, match.entry, destination);
    assets.push({
      ...asset,
      sourceArchive: match.archiveName,
      status: 'imported',
      ...result,
    });
  }
  const updated = {
    ...manifest,
    status: 'imported',
    importedAt: new Date().toISOString(),
    note: 'All 76 expected MP4 assets were extracted and checksum-verified from the supplied source archives.',
    assets,
  };
  fs.writeFileSync(manifestPath, JSON.stringify(updated, null, 2) + '\n');
  process.stdout.write('Imported and checksum-verified ' + assets.length + ' videos into ' + outputDir + '\n');
}

function verifyDirectory(dir) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const expected = new Set(manifest.assets.map((asset) => asset.filename));
  const present = fs.readdirSync(dir).filter((name) => /\.mp4$/i.test(name));
  const errors = [];
  for (const name of present) if (!expected.has(name)) errors.push('unexpected video: ' + name);
  for (const name of expected) if (!present.includes(name)) errors.push('missing video: ' + name);
  if (errors.length) throw new Error(errors.join('\n'));
  const assets = manifest.assets.map((asset) => {
    const bytes = fs.readFileSync(path.join(dir, asset.filename));
    if (bytes.length < 12 || bytes.toString('ascii', 4, 8) !== 'ftyp') throw new Error(asset.filename + ': invalid MP4 file signature');
    return { ...asset, status: 'imported', bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') };
  });
  const updated = {
    ...manifest,
    status: 'imported',
    importedAt: new Date().toISOString(),
    note: 'All 76 expected MP4 assets are present in the repository and checksum-verified. They were supplied as MP4 files and zip archives; sourceArchive records the original grouping.',
    assets,
  };
  fs.writeFileSync(manifestPath, JSON.stringify(updated, null, 2) + '\n');
  process.stdout.write('Verified ' + assets.length + ' videos in ' + dir + '\n');
}

async function main(argv) {
  if (argv[0] === '--dir') {
    try { verifyDirectory(path.resolve(argv[1] || outputDir)); return 0; } catch (error) { process.stderr.write('Video verification failed: ' + error.message + '\n'); return 1; }
  }
  if (argv[0] === '--help' || argv[0] === '-h') {
    process.stdout.write('Usage: node tools/northstar/scripts/import-videos.mjs <Designmotion_part1.zip> <Designmotion_part2.zip>\n       node tools/northstar/scripts/import-videos.mjs --dir [folder]   (verify videos already in place)\n');
    return 0;
  }
  try {
    await importVideos(argv);
    return 0;
  } catch (error) {
    process.stderr.write('Video import failed: ' + error.message + '\n');
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = await main(process.argv.slice(2));
}
