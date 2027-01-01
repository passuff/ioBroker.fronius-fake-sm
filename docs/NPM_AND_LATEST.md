# npm publish + Latest PR

## Trusted Publishing (preferred)

Tracked historically in https://github.com/passuff/ioBroker.fronius-fake-sm/issues/2 (resolved for 0.5.56+).

1. Create the empty package once on https://www.npmjs.com (name `iobroker.fronius-fake-sm`) **or** publish the first version with a one-time token.
2. On the package → **Settings → Trusted Publisher** → GitHub Actions:
   - Organization/user: `passuff`
   - Repository: `ioBroker.fronius-fake-sm`
   - Workflow: `test-and-release.yml`
3. After Trusted Publishing is active, re-run the failed **deploy** job on the release tag (or re-push the tag). Deploy uses OIDC (`id-token: write`). Do not bump a new version only to retry OIDC.

## npm owners

```bash
npm owner add bluefox iobroker.fronius-fake-sm
```

**Lesson:** Passkey-only `npm login` is not enough for owner mutation (`EOWNERMUTATE`). Use OTP, or send an invite and have bluefox accept. Confirm `npm owner ls iobroker.fronius-fake-sm` shows `passuff` and `bluefox` before Latest review.

## Latest repository

```bash
git clone https://github.com/<you>/ioBroker.repositories.git
cd ioBroker.repositories
npm i
npm run addToLatest -- --name fronius-fake-sm --type energy
```

### Object dump (blocker)

See [`OBJECT_DUMP.md`](OBJECT_DUMP.md). Summary:

- Live Admin export only; filename `fronius-fake-sm.0.json`
- Attach as **file** on the PR — never paste JSON into the comment body
- Template dumps from `instanceObjects` are invalid

Open Latest PR: https://github.com/ioBroker/ioBroker.repositories/pull/7354  
(Closed draft #7337 is historical only.)

When the bot asks for AI pre-check: run skill `review-adapter-for-io-broker` and attach the report. After fixes: `@iobroker-bot recheck` once — do not block the session waiting for the bot.

## Soft suggestions (non-blocking)

- Root `tsconfig.json` + `@tsconfig/node22` (S0085/S0087)
- Dependabot: keep `open-pull-requests-limit` ≥ 15; prefer weekly cron; automerge via `.github/workflows/automerge-dependabot.yml` with rules in `.github/auto-merge.yml` (S8913/S8914; no major updates)
- Do **not** add `manual-review` release-script plugin (blocks unattended publish)

## CI note

macOS GHA “not acquired” / capacity / E3031 after a green publish is runner scarcity → `gh run rerun --failed`, not a code change.

## Forum

Paste/update `docs/FORUM_TESTER_POST.de.md` in  
Tester → **…nicht in offiziellem Repo**  
Title: `Test Adapter fronius-fake-sm v0.5.x`  
Existing thread: https://forum.iobroker.net/topic/85973/test-adapter-fronius-fake-sm-v0.5.x — **edit** version/PR links instead of creating a new topic.  
GitHub mirror: https://github.com/passuff/ioBroker.fronius-fake-sm/issues/1
