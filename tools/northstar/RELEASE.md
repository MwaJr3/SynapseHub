# Northstar release and rollback procedure

Northstar is an internal, repository-local tool. Its package is deliberately marked
`private: true`; **do not publish it to the public npm registry**. Distribution is
through the reviewed SynapseHub repository and its signed-off Git history.

## Before a release

Run the checks from the repository root with Node 20 and Node 22 (the supported minimum is Node 20). CI verifies both on Ubuntu; see `COMPATIBILITY.md` for unverified platforms:

```bash
npm ci
npm audit --audit-level=high
npm run typecheck
npm test
npm run ux:test
npm run ux:knowledge:validate
npm run ux:scan -- --strict
npm run build
npx playwright test
node --test tools/northstar/test/clean-install.test.mjs
node tools/northstar/scripts/benchmark.mjs
```

From `tools/northstar`, regenerate the derived pattern catalogues after changing
`catalogue.json`:

```bash
npm run generate:catalogue
```

Review the generated diff and run the catalogue-generation contract test. Never edit
`catalogue.generated.mjs` or `engine/basePatterns.ts` by hand.

Before tagging:

1. Update `CHANGELOG.md` and bump `package.json` using semantic versioning.
2. Confirm `LICENSE` and all vendored component licence files are present.
3. Confirm all 76 video assets remain ordinary Git blobs and their manifest hashes
   pass `node tools/northstar/scripts/import-videos.mjs --dir`.
4. Confirm the strict repository scan, generated audit report, typecheck, tests,
   production build and Playwright checks are green on the exact release commit.
5. Have the pull request reviewed and merged; do not release a branch or draft PR.

## Tag and publish

After merge, create an annotated repository tag named
`northstar-v<MAJOR>.<MINOR>.<PATCH>` on the verified commit and create a GitHub
Release using the matching changelog section. Keep the release private to the
repository's normal access policy. No npm package publication is part of this process.

## Rollback

Northstar has no database migrations or runtime service state. If a release causes a
regression:

1. Mark the GitHub Release as withdrawn and stop promoting the affected tag.
2. Revert the responsible merged commit (or merge a narrowly scoped fix-forward PR).
3. Re-run the full release checks on the rollback commit.
4. Tag a new patch release; do not move or silently rewrite an existing published tag.
5. Record the reason and affected version in `CHANGELOG.md`.

For generated catalogue changes, restore or correct `catalogue.json`, then regenerate
both projections. For video changes, restore the manifest and ordinary Git blobs
together; do not add Git LFS attributes as a workaround.
