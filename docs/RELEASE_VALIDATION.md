# Release validation checklist (pre-Latest)

## Automated

- [x] `npm run test:ci` (unit + package)
- [x] GitHub Actions green on `main`
- [x] Online https://adapter-check.iobroker.in/ after npm publish (0.5.57+)
- [x] Tags `v0.5.55` … `v0.5.57` on `main`
- [x] npm Trusted Publishing (OIDC) configured → deploy publishes
- [x] Latest PR: https://github.com/ioBroker/ioBroker.repositories/pull/7354
- [x] Tester mirror: https://github.com/passuff/ioBroker.fronius-fake-sm/issues/1 + `docs/FORUM_TESTER_POST.de.md`
- [x] Forum thread: https://forum.iobroker.net/topic/85973/test-adapter-fronius-fake-sm-v0.5.x (edit, do not duplicate)

## Compact mode

`common.compact: true` is set. On a host with compact enabled:

1. Start instance → green / connected as expected
2. Stop instance → no further log spam, port 502 and :5279 released
3. Start again → Modbus + local proxy bind again
4. Prefer `adapter.setTimeout` / clear on unload (see Best Practices)

Lab note (2026-11-29/30): daemon mode stable overnight; Loc3 stayed visible with 0 adapter restarts for multi-day PID.

## Clean install (second host)

```bash
cd /opt/iobroker
npm i passuff/ioBroker.fronius-fake-sm --production --prefix .
iobroker upload fronius-fake-sm
iobroker add fronius-fake-sm
```

Smoke:

1. OpenAPI: token → discover → feed → meter.power moves
2. Gen24 Loc3 unit 3 port 502 technician
3. Optional local: Shine → redirect → proxyClientCount ≥ 1
4. Restart instance → eProduced continuous

## Object dump (for Latest PR) — checklist

- [x] Live Admin (or equivalent REST) export of running `fronius-fake-sm.0`
- [x] Filename `fronius-fake-sm.0.json` (in `docs/object-dump/`, committed)
- [x] Upload path works: `gh attach` → `user-attachments/files/…` link (see OBJECT_DUMP.md)
- [ ] Dump contains all object types and passes local `checkObjectStructure` with 0 errors (needs release with `inverter` folder migration)
- [ ] Clean dump attached on Latest PR + `RE-CHECK!` → bot reports no errors
- [x] Not a template from `instanceObjects`

See [`OBJECT_DUMP.md`](OBJECT_DUMP.md) and https://github.com/ioBroker/ioBroker.repochecker/blob/master/OBJECTDUMP.md

## Known limits to document for testers

- Gen24 UI / Solar API slower than 1 s Modbus
- Stick often leaves local proxy evenings; gap warn only (no auto re-redirect — Shine lockout)
- Seed-recover after long offline / cold restart: typically &lt;1–2 s with last-seed tier
