#!/usr/bin/env node
/**
 * PreToolUse guard for Bash.
 *
 * The engine's contract says no commit, no push, no deploy and no destructive
 * filesystem command without the user asking. A promise in a skill file is not a
 * mechanism; this hook is. It reads the hook payload from stdin, looks at the
 * command about to run, and blocks the ones that cannot be undone by a subsequent
 * edit.
 *
 * Deliberate design choices:
 *   - It blocks by exit code 2 and a message on stderr, which Claude Code feeds back
 *     to the model. It never silently rewrites the command.
 *   - It tokenizes a conservative subset of shell syntax and inspects command
 *     arguments. Unknown global options, malformed quoting and dynamic command
 *     forms fail closed. It does not evaluate shell expansions or execute commands.
 *   - It can be bypassed on purpose (`NORTHSTAR_ALLOW_GIT=1`), because a safety net
 *     that cannot be removed gets removed entirely.
 *
 * Exit codes: 0 = allow, 2 = block with a reason.
 */

import fs from 'node:fs';

const GIT_VALUE_OPTIONS = new Set(['-C', '-c', '--git-dir', '--work-tree', '--config-env', '--namespace', '--super-prefix']);
const GIT_FLAG_OPTIONS = new Set(['--no-pager', '-P', '--paginate', '-p', '--no-optional-locks', '--no-replace-objects', '--no-lazy-fetch', '--literal-pathspecs', '--glob-pathspecs', '--icase-pathspecs', '--noglob-pathspecs', '--bare', '--help', '-h', '--version']);
const GIT_SAFE_SUBCOMMANDS = new Set(['status', 'diff', 'log', 'show', 'rev-parse', 'branch', 'remote', 'tag', 'ls-files', 'grep', 'blame', 'cat-file', 'ls-tree', 'show-ref', 'describe', 'config', 'check-ignore', 'check-attr', 'diff-tree', 'shortlog', 'whatchanged', 'count-objects', 'fsck', 'reflog', 'worktree', 'stash', 'submodule', 'sparse-checkout', 'check-ref-format', 'version', 'help', 'add', 'fetch', 'clone', 'init', 'apply', 'switch', 'checkout', 'restore', 'merge-base', 'rev-list', 'for-each-ref', 'symbolic-ref', 'diff-index', 'diff-files', 'archive', 'bundle', 'verify-commit', 'verify-tag', 'annotate', 'range-diff']);
const PACKAGE_VALUE_OPTIONS = new Set(['--prefix', '-C', '--workspace', '-w', '--dir', '--cwd', '--userconfig', '--config', '--filter', '--registry', '--tag', '--access', '--otp', '--scope', '--cache', '--store-dir']);
const PACKAGE_FLAG_OPTIONS = new Set(['--silent', '--quiet', '--json', '--no-fund', '--no-audit', '--ignore-scripts', '--global', '-g', '--recursive', '-r', '--offline', '--prefer-offline', '--immutable', '--immutable-cache', '--check', '--frozen-lockfile', '--yes', '-y', '--no-verify', '--no-check', '--no-lock', '--unstable', '--unstable-sloppy-imports', '--allow-all', '-A', '--allow-net', '--allow-read', '--allow-write', '--allow-env', '--allow-run']);
const SHELL_SEPARATORS = new Set([';', '&&', '||', '|', '&', '(', ')']);
const DEPLOY_TOOLS = new Set(['vercel', 'netlify', 'fly', 'railway', 'heroku']);

function tokenizeCommand(command) {
  const tokens = [];
  let token = '';
  let started = false;
  let quote = '';
  let escaped = false;
  const flush = () => { if (started) tokens.push(token); token = ''; started = false; };
  for (let index = 0; index < command.length; index += 1) {
    const character = command[index];
    if (quote) {
      if (escaped) { token += character; escaped = false; continue; }
      if (quote === '"' && (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2;
      continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }

  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) {
    return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  }
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) {
    return blocked('forced Git clean can permanently delete untracked files');
  }
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || (arg === '--delete' && rest.includes('--force')))) {
    return blocked('deleting a Git branch needs explicit authorisation');
  }
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) {
    return blocked('deleting a Git tag needs explicit authorisation');
  }
  if (subcommand === 'checkout' && rest[0] === '--') {
    return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  }
  if (subcommand === 'restore' || subcommand === 'rm') {
    return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  }
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) {
    return blocked('discarding Git stashes needs explicit authorisation');
  }
  if (subcommand === 'worktree' && rest[0] === 'remove') {
    return blocked('removing a Git worktree needs explicit authorisation');
  }
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2;
      continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option) || PACKAGE_FLAG_OPTIONS.has(name)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }

  const subcommand = args[index];
  if (!subcommand) return null;
  const dollar = String.fromCharCode(36);
  if (subcommand.startsWith(dollar) || subcommand.includes('*')) {
    return blocked('dynamic package-manager subcommands are not safe to classify');
  }
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) {
    return blocked('package publishing or deployment needs explicit authorisation');
  }
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) {
    return blocked('forcing a package version change needs explicit authorisation');
  }
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (script.startsWith(dollar) || script.includes('*')) return blocked('dynamic package scripts are not safe to classify');
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) {
      return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
    }
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const dollar = String.fromCharCode(36);
  if (command.startsWith(dollar) || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    const subcommand = args.find((arg) => !arg.startsWith('-'));
    if (subcommand && (subcommand.startsWith(dollar) || subcommand.includes('*'))) {
      return blocked('dynamic deployment commands are not safe to classify');
    }
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target.startsWith(dollar) || target.includes('*') || target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '..' || target.startsWith('../'))) {
      return blocked('recursive force delete outside or dynamically scoped from the working tree is never part of a UX fix');
    }
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || subcommand.includes('*')) return blocked('dynamic package-manager subcommands are not safe to classify');
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || script.includes('*')) return blocked('dynamic package scripts are not safe to classify');
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || subcommand.includes('*')) return blocked('dynamic package-manager subcommands are not safe to classify');
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || subcommand?.includes('*')) return blocked('dynamic deployment commands are not safe to classify');
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || subcommand.includes('*')) return blocked('dynamic package-manager subcommands are not safe to classify');
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || script.includes('*')) return blocked('dynamic package scripts are not safe to classify');
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || subcommand.includes('*')) return blocked('dynamic package-manager subcommands are not safe to classify');
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || target.includes('*') || target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside or dynamically scoped from the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || subcommand.includes('*')) return blocked('dynamic package-manager subcommands are not safe to classify');
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || script.includes('*')) return blocked('dynamic package scripts are not safe to classify');
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || subcommand.includes('*')) return blocked('dynamic package-manager subcommands are not safe to classify');
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || subcommand?.includes('*')) return blocked('dynamic deployment commands are not safe to classify');
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || subcommand.includes('*')) return blocked('dynamic package-manager subcommands are not safe to classify');
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || script.includes('*')) return blocked('dynamic package scripts are not safe to classify');
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());) || subcommand.includes('*')) return blocked('dynamic package-manager subcommands are not safe to classify');
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main()); && command[index + 1] === '('))) return { malformed: true, tokens: [] };
      if (quote !== "'" && character === '\\') { escaped = true; continue; }
      if (character === quote) { quote = ''; continue; }
      token += character; started = true; continue;
    }
    if (character === "'" || character === '"') { quote = character; started = true; continue; }
    if (character.charCodeAt(0) === 96 || (character === '$' && command[index + 1] === '(')) return { malformed: true, tokens: [] };
    if (character === '\\') { escaped = true; started = true; continue; }
    if (character === '\n' || character === '\r') { flush(); tokens.push(';'); continue; }
    if (/\s/.test(character)) { flush(); continue; }
    if (character === '&' || character === '|') {
      flush();
      const doubled = command[index + 1] === character;
      tokens.push(doubled ? character + character : character);
      if (doubled) index += 1;
      continue;
    }
    if (character === ';' || character === '(' || character === ')') { flush(); tokens.push(character); continue; }
    token += character; started = true;
  }
  if (quote || escaped) return { malformed: true, tokens: [] };
  flush();
  return { malformed: false, tokens };
}

function splitSegments(tokens) {
  const segments = [];
  let current = [];
  for (const token of tokens) {
    if (SHELL_SEPARATORS.has(token)) { if (current.length) segments.push(current); current = []; }
    else current.push(token);
  }
  if (current.length) segments.push(current);
  return segments;
}

function basename(command) { return command.split(/[\\/]/).pop().toLowerCase(); }
function isAssignment(token) { return /^[A-Za-z_][A-Za-z0-9_]*=/.test(token); }
function blocked(reason) { return { reason }; }

function unwrapCommand(tokens, depth = 0) {
  if (depth > 6) return { blocked: true, reason: 'nested command wrappers exceed the safe parsing limit' };
  let index = 0;
  while (index < tokens.length) {
    if (isAssignment(tokens[index])) { index += 1; continue; }
    const executable = basename(tokens[index]);
    if (executable === 'sudo' || executable === 'doas') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (['-u', '-g', '-h', '-p', '-C', '-D', '-R', '-r', '-t', '--user', '--group', '--host', '--prompt', '--chdir'].includes(option)) index += 2;
        else if (/^(?:--[^=]+=|-[A-Za-z]{2,})/.test(option) || ['-H', '-n', '-E', '-S', '-b', '-s', '-k', '-K'].includes(option)) index += 1;
        else return { blocked: true, reason: 'unrecognised privilege-wrapper option: ' + option };
      }
      continue;
    }
    if (executable === 'env') {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (option === '--') { index += 1; break; }
        if (isAssignment(option) || ['-i', '--ignore-environment', '-0'].includes(option)) { index += 1; continue; }
        if (['-u', '--unset', '-C', '--chdir'].includes(option)) { index += 2; continue; }
        if (option.startsWith('--unset=') || option.startsWith('--chdir=')) { index += 1; continue; }
        if (option === '-S' || option === '--split-string') {
          const nested = tokens[index + 1];
          if (!nested) return { blocked: true, reason: 'env split-string has no command to inspect' };
          return { nested, depth: depth + 1 };
        }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised env option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'command') { index += 1; while (['-p', '-v', '-V'].includes(tokens[index])) index += 1; continue; }
    if (['nohup', 'time', 'setsid'].includes(executable)) { index += 1; continue; }
    if (executable === 'timeout') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-k', '--kill-after', '-s', '--signal'].includes(option) ? 2 : 1; }
      if (index < tokens.length && /^\d/.test(tokens[index])) index += 1;
      continue;
    }
    if (executable === 'corepack') { index += 1; while (index < tokens.length && tokens[index].startsWith('--')) index += 1; continue; }
    if (['npx', 'bunx'].includes(executable)) {
      index += 1;
      while (index < tokens.length) {
        const option = tokens[index];
        if (['-y', '--yes'].includes(option)) { index += 1; continue; }
        if (['-p', '--package'].includes(option)) { index += 2; continue; }
        if (['-c', '--call'].includes(option)) { const nested = tokens[index + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'package runner call has no command to inspect' }; }
        if (option === '--') { index += 1; break; }
        if (option.startsWith('-')) return { blocked: true, reason: 'unrecognised package-runner option: ' + option };
        break;
      }
      continue;
    }
    if (executable === 'xargs') {
      index += 1;
      while (index < tokens.length && tokens[index].startsWith('-')) { const option = tokens[index]; index += ['-I', '-n', '-P', '-d', '-E'].includes(option) ? 2 : 1; }
      continue;
    }
    if (['sh', 'bash', 'dash', 'zsh'].includes(executable)) {
      const commandFlag = tokens.findIndex((token, tokenIndex) => tokenIndex > index && /^-[A-Za-z]*c[A-Za-z]*$/.test(token));
      if (commandFlag >= 0) { const nested = tokens[commandFlag + 1]; return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'shell -c has no command to inspect' }; }
      return { command: executable, args: tokens.slice(index + 1) };
    }
    if (executable === 'eval') {
      const nested = tokens.slice(index + 1).join(' ');
      return nested ? { nested, depth: depth + 1 } : { blocked: true, reason: 'eval has no command to inspect' };
    }
    return { command: executable, args: tokens.slice(index + 1) };
  }
  return null;
}

function inspectGit(args) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (GIT_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('Git global option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (GIT_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    if ((option.startsWith('-C') || option.startsWith('-c')) && option.length > 2) { index += 1; continue; }
    if (option.startsWith('--exec-path=')) { index += 1; continue; }
    if (option === '--exec-path') { index += 1; continue; }
    return blocked('unrecognised Git global option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['commit', 'push', 'rebase', 'merge', 'cherry-pick', 'revert', 'am', 'filter-branch', 'filter-repo'].includes(subcommand)) return blocked('Git ' + subcommand + ' changes repository history or publishes changes and needs explicit authorisation');
  if (subcommand === 'reset') return blocked('Git reset changes the index or working tree and needs explicit authorisation');
  if (subcommand === 'clean' && rest.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')))) return blocked('forced Git clean can permanently delete untracked files');
  if (subcommand === 'branch' && rest.some((arg) => arg === '-D' || arg === '--delete' && rest.includes('--force'))) return blocked('deleting a Git branch needs explicit authorisation');
  if (subcommand === 'tag' && rest.some((arg) => ['-d', '--delete'].includes(arg))) return blocked('deleting a Git tag needs explicit authorisation');
  if (subcommand === 'checkout' && rest[0] === '--') return blocked('discarding working-tree changes with Git checkout needs explicit authorisation');
  if (subcommand === 'restore' || subcommand === 'rm') return blocked('Git ' + subcommand + ' changes or deletes working-tree files and needs explicit authorisation');
  if (subcommand === 'stash' && ['drop', 'clear'].includes(rest[0])) return blocked('discarding Git stashes needs explicit authorisation');
  if (subcommand === 'worktree' && rest[0] === 'remove') return blocked('removing a Git worktree needs explicit authorisation');
  if (!GIT_SAFE_SUBCOMMANDS.has(subcommand)) return blocked('unrecognised Git subcommand: ' + subcommand);
  return null;
}

function inspectPackageManager(args, depth) {
  let index = 0;
  while (index < args.length) {
    const option = args[index];
    if (option === '--') { index += 1; break; }
    if (!option.startsWith('-')) break;
    const [name] = option.split('=', 1);
    if (PACKAGE_VALUE_OPTIONS.has(name)) {
      if (option.includes('=')) { index += 1; continue; }
      if (!args[index + 1]) return blocked('package-manager option ' + name + ' requires a value');
      index += 2; continue;
    }
    if (PACKAGE_FLAG_OPTIONS.has(option)) { index += 1; continue; }
    return blocked('unrecognised package-manager option: ' + option);
  }
  const subcommand = args[index];
  if (!subcommand) return null;
  const rest = args.slice(index + 1);
  if (['publish', 'deploy', 'release', 'ship'].includes(subcommand)) return blocked('package publishing or deployment needs explicit authorisation');
  if (subcommand === 'version' && rest.some((arg) => arg === '--force' || arg === '-f')) return blocked('forcing a package version change needs explicit authorisation');
  if (['exec', 'x'].includes(subcommand)) {
    const nested = rest[0] === '--' ? rest.slice(1) : rest;
    return nested.length ? inspectTokens(nested, depth + 1) : null;
  }
  if (subcommand === 'run' || subcommand === 'task') {
    const script = rest[0] ?? '';
    if (/(?:publish|deploy|release|ship|production)/i.test(script)) return blocked('package script ' + script + ' may publish or deploy and needs explicit authorisation');
  }
  return null;
}

function inspectCommand(command, args, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  if (command.startsWith('$') || command.includes('*')) return blocked('dynamic command names are not safe to classify');
  if (command === 'git') return inspectGit(args);
  if (['npm', 'pnpm', 'yarn', 'bun', 'deno'].includes(command)) return inspectPackageManager(args, depth);
  if (DEPLOY_TOOLS.has(command)) {
    if (args.includes('deploy') || args.includes('up') || args.includes('--prod') || args.includes('--production')) {
      return blocked('deployments need explicit authorisation');
    }
  }
  if (command === 'rm') {
    const recursive = args.some((arg) => arg === '--recursive' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('r')));
    const force = args.some((arg) => arg === '--force' || (arg.startsWith('-') && !arg.startsWith('--') && arg.slice(1).includes('f')));
    const paths = args.filter((arg) => arg !== '--' && !arg.startsWith('-'));
    if (recursive && force && paths.some((target) => target === '/' || target.startsWith('/') || target === '~' || target.startsWith('~/') || target === '$HOME' || target.startsWith('$HOME/') || target === '..' || target.startsWith('../'))) return blocked('recursive force delete outside the working tree is never part of a UX fix');
  }
  return null;
}

function inspectTokens(tokens, depth = 0) {
  const unwrapped = unwrapCommand(tokens, depth);
  if (!unwrapped) return null;
  if (unwrapped.blocked) return blocked(unwrapped.reason);
  if (unwrapped.nested) return inspectCommandString(unwrapped.nested, unwrapped.depth ?? depth + 1);
  return inspectCommand(unwrapped.command, unwrapped.args ?? [], depth);
}

function inspectCommandString(command, depth = 0) {
  if (depth > 6) return blocked('nested command wrappers exceed the safe parsing limit');
  const parsed = tokenizeCommand(command);
  if (parsed.malformed) return blocked('unrecognised or incomplete shell quoting cannot be safely inspected');
  for (const segment of splitSegments(parsed.tokens)) {
    const result = inspectTokens(segment, depth);
    if (result) return result;
  }
  return null;
}

const ALLOW_OVERRIDE = process.env.NORTHSTAR_ALLOW_GIT === '1';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function main() {
  const raw = readStdin();
  if (!raw.trim()) return 0;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    // A malformed payload is not a reason to block the user's work.
    return 0;
  }

  if (payload?.tool_name && payload.tool_name !== 'Bash') return 0;
  const command = payload?.tool_input?.command;
  if (typeof command !== 'string' || !command.trim()) return 0;

  const decision = inspectCommandString(command);
  if (!decision) return 0;
  if (ALLOW_OVERRIDE) {
    process.stderr.write('northstar: allowing "' + command + '" because NORTHSTAR_ALLOW_GIT=1\n');
    return 0;
  }
  process.stderr.write(
    [
      'northstar-ux-engine blocked this command.',
      '',
      '  ' + command,
      '',
      'Reason: ' + decision.reason + '.',
      'Ask the user for authorisation and let them run it, or set',
      'NORTHSTAR_ALLOW_GIT=1 for the session if they have already approved it.',
    ].join('\n'),
  );
  return 2;
}

process.exit(main());