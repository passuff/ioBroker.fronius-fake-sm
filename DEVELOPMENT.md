# Development

## Scripts

- `npm run test:unit` — unit tests
- `npm run test:package` — `@iobroker/testing` package tests
- `npm run test:ci` — unit + package (CI)
- `npm run test:integration` — integration (needs js-controller fixtures)
- `npm run build:admin` — build custom admin panel into `admin/custom/`
- `npm run release` — `@alcalzone/release-script` (version bump, tag, publish via GHA)

## Local checks

```bash
npm run test:ci
npx @iobroker/repochecker https://github.com/passuff/ioBroker.fronius-fake-sm --local
```

Admin jsonConfig / i18n helpers:

```bash
node scripts/fix-repochecker-blockers.mjs
node scripts/sync-i18n.mjs
```

## Compact mode

`common.compact` is `true`. Do not use `process.env` or `process.exit` in adapter runtime sources (`main.js`, `lib/`). Lab allowlists belong in native config.

## Latest / npm review

See `docs/NPM_AND_LATEST.md` and `docs/OBJECT_DUMP.md`. Cursor rule: `.cursor/rules/iobroker-latest-review.mdc`.

Object dump for Latest PRs must be a **live Admin export** attached as file `fronius-fake-sm.0.json` — never paste JSON into the PR comment, never use an `instanceObjects` template.

## Manual smoke without js-controller

See `test/manual-run-standalone.js` (CLI args; not part of the published adapter path).
