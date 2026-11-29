import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateArchiveListing, writeVideoStream } from '../scripts/import-videos.mjs';
import { Readable } from 'node:stream';
import os from 'node:os';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'assets/videos/manifest.json'), 'utf8'));

describe('76-pattern video evidence manifest', () => {
  it('maps every canonical pattern to one uniquely named MP4', () => {
    assert.equal(manifest.assets.length, 76);
    assert.equal(new Set(manifest.assets.map((asset) => asset.patternId)).size, 76);
    assert.equal(new Set(manifest.assets.map((asset) => asset.filename)).size, 76);
    manifest.assets.forEach((asset, index) => {
      assert.equal(asset.patternId, 'P' + (index + 1));
      assert.match(asset.filename, /^[a-z0-9-]+\.mp4$/);
      assert.ok(['Designmotion_part1.zip','Designmotion_part2.zip'].includes(asset.sourceArchive));
    });
  });

  it('distinguishes a manifest-only checkout from a verified binary import', () => {
    assert.equal(manifest.sourceArchives.reduce((sum, archive) => sum + archive.videoCount, 0), 76);
    if (manifest.status === 'awaiting-binary-import') {
      assert.ok(manifest.assets.every((asset) => asset.status === 'awaiting-binary-import'));
      assert.ok(manifest.assets.every((asset) => asset.sha256 === undefined && asset.bytes === undefined));
      return;
    }

    assert.equal(manifest.status, 'imported');
    manifest.assets.forEach((asset) => {
      const videoPath = path.join(root, 'assets/videos', asset.filename);
      assert.equal(asset.status, 'imported');
      assert.ok(Number.isInteger(asset.bytes) && asset.bytes > 12);
      assert.match(asset.sha256, /^[a-f0-9]{64}$/);
      assert.ok(fs.existsSync(videoPath), asset.filename + ' must exist after import');
      const bytes = fs.readFileSync(videoPath);
      assert.equal(bytes.length, asset.bytes);
      assert.equal(bytes.toString('ascii', 4, 8), 'ftyp');
      assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.sha256);
    });
  });

  it('detects missing, duplicate, unexpected and wrongly assigned archive entries', () => {
    const sample = { assets: [
      { filename: 'a.mp4', sourceArchive: 'part1.zip' },
      { filename: 'b.mp4', sourceArchive: 'part2.zip' },
    ] };
    const result = validateArchiveListing(sample, [
      ['part1.zip', ['a.mp4', 'extra.mp4']],
      ['part2.zip', ['a.mp4']],
    ]);
    assert.ok(result.errors.some((error) => error.includes('unexpected')));
    assert.ok(result.errors.some((error) => error.includes('more than one')));
    assert.ok(result.errors.some((error) => error.includes('missing')));
    assert.ok(result.errors.some((error) => error.includes('expected in')));
  });

  it('stores MP4 files as ordinary Git blobs (no LFS rule)', () => {
    const file = path.resolve(root, '../..', '.gitattributes');
    const attributes = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    assert.doesNotMatch(attributes, /assets\/videos\/\*\.mp4 filter=lfs/);
  });

  it('rejects nested, absolute and backslash MP4 archive paths', () => {
    const sample = { assets: [{ filename: 'a.mp4', sourceArchive: 'part1.zip' }] };
    const result = validateArchiveListing(sample, [
      ['part1.zip', ['nested/a.mp4', '../a.mp4', '/a.mp4', 'nested\\\\a.mp4']],
    ]);
    assert.ok(result.errors.some((error) => error.includes('must be a root-level filename')));
    assert.ok(result.errors.some((error) => error.includes('missing video: a.mp4')));
    assert.equal(result.found.has('a.mp4'), false);
  });

});


describe('streaming video import', () => {
  it('writes and hashes a video larger than the old 32 MiB child-process buffer', async () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'northstar-video-'));
    const destination = path.join(directory, 'large.mp4');
    const payload = Buffer.alloc(34 * 1024 * 1024);
    payload.write('ftyp', 4, 'ascii');
    try {
      const result = await writeVideoStream(Readable.from([payload]), destination);
      assert.equal(result.bytes, payload.length);
      assert.equal(result.sha256, createHash('sha256').update(payload).digest('hex'));
      assert.equal(fs.statSync(destination).size, payload.length);
    } finally {
      fs.rmSync(directory, { recursive: true, force: true });
    }
  });

  it('accepts MP4 signatures split across stream chunks', async () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'northstar-video-'));
    const destination = path.join(directory, 'chunked.mp4');
    try {
      const result = await writeVideoStream(Readable.from([
        Buffer.from([0, 0, 0, 24]),
        Buffer.from('ftypisom00000000'),
      ]), destination);
      assert.equal(result.bytes, 20);
      assert.equal(fs.readFileSync(destination).toString('ascii', 4, 8), 'ftyp');
    } finally {
      fs.rmSync(directory, { recursive: true, force: true });
    }
  });

});
