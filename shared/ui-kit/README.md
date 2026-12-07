# Shared UI kit (copy-in components)

Canonical source for the animated components used across the product frontends. Each frontend deploys from its own
root directory, so the components are **copied into each frontend** by `scripts/sync-ui-kit.mjs` (not imported from
here). Edit them here, then sync; `--check` (and the vitest drift test) fails if a frontend's copy differs.

| Component | From | Licence |
|---|---|---|
| NumberTicker, BorderBeam, BlurFade, Marquee | [Magic UI](https://github.com/magicuidesign/magicui) | MIT (`LICENSES/magicui-MIT.md`) |
| DirectionAwareTabs, TextureButton | [cult-ui](https://github.com/nolly-studio/cult-ui) | MIT (`LICENSES/cult-ui-MIT.md`) |

Every file starts with its source URL (pinned to the upstream commit) and the local changes made — chiefly
`prefers-reduced-motion` guards and the import path for `cn`. Required styles live in `src/styles/ui-kit.css`
(marquee keyframes, `--shadow-inner-shadow`), imported from each app's main stylesheet by the sync script.

`excludeFrontends` lists apps that already carry their own earlier copies (ChessScope, secops-dash); they move to the
kit when their branches have merged.
