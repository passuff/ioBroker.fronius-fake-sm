# npm publish + Latest PR

## Trusted Publishing (preferred)

1. Create the empty package once on https://www.npmjs.com (name `iobroker.fronius-fake-sm`) **or** publish the first version with a one-time token.
2. On the package → **Settings → Trusted Publisher** → GitHub Actions:
   - Organization/user: `passuff`
   - Repository: `ioBroker.fronius-fake-sm`
   - Workflow: `test-and-release.yml`
3. Tag a release (`npm run release patch` or push `vX.Y.Z`). Deploy job uses OIDC (`id-token: write`).

## After first npm publish

```bash
npm owner add bluefox iobroker.fronius-fake-sm
```

## Latest repository

```bash
git clone https://github.com/<you>/ioBroker.repositories.git
cd ioBroker.repositories
npm i
npm run addToLatest -- --name fronius-fake-sm --type energy
```

Attach an object dump of a running instance (`fronius-fake-sm.0`) per  
https://github.com/ioBroker/ioBroker.repochecker/blob/master/OBJECTDUMP.md  
(see `docs/OBJECT_DUMP.md` in this repo).

Open PR against `ioBroker/ioBroker.repositories` (sources-dist.json).

## Forum

Paste `docs/FORUM_TESTER_POST.de.md` into  
Tester → **…nicht in offiziellem Repo**  
Title: `Test Adapter fronius-fake-sm v0.5.x`  
GitHub mirror: https://github.com/passuff/ioBroker.fronius-fake-sm/issues/1
