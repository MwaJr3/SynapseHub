# Northstar compatibility matrix

Northstar's documented minimum runtime is Node 20 (Node.js 20) or newer. The repository CI
executes clean-consumer smoke tests and the 512-file audit benchmark on these
combinations:

| Runtime | CI platform | Status |
| --- | --- | --- |
| Node.js 20 | Ubuntu GitHub-hosted runner | Verified |
| Node.js 22 | Ubuntu GitHub-hosted runner | Verified |
| Node.js 20/22 | Windows | Not yet verified |
| Node.js 20/22 | macOS | Not yet verified |

The benchmark creates 512 accessible HTML files across 32 project directories and
runs the standard-library `northstar audit` command. Its CI budget is 20 seconds.
The benchmark reports actual elapsed time, Node version and platform; it is a
repeatable smoke baseline, not a claim about every repository or hardware profile.

The `scan` verb additionally requires the repository's `vite-node` development
dependency. The `patterns`, `audit`, `check`, `fix`, `hooks` and `watch`
verbs use Node's standard library.
