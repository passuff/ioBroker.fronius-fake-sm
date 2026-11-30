# Release validation checklist (pre-Latest)

## Automated

- [x] `npm run test:ci` (unit + package)
- [x] GitHub Actions green on `main` (Test and Release success after checker/CI matrix update)
- [ ] Online https://adapter-check.iobroker.in/ after npm publish (local Errors left: E2000 npm missing until Trusted Publishing)
- [x] Tag `v0.5.55` on current `main`
- [ ] npm Trusted Publishing configured → deploy publishes (tracked: issue #2)
- [x] Latest draft PR: https://github.com/ioBroker/ioBroker.repositories/pull/7337
- [x] Tester mirror: https://github.com/passuff/ioBroker.fronius-fake-sm/issues/1 + `docs/FORUM_TESTER_POST.de.md`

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

## Object dump (for Latest PR)

See https://github.com/ioBroker/ioBroker.repochecker/blob/master/OBJECTDUMP.md  
Script: `scripts/export-object-dump.sh` (lab) or Admin → Objects export for `fronius-fake-sm.0`.

## Known limits to document for testers

- Gen24 UI / Solar API slower than 1 s Modbus
- Stick often leaves local proxy evenings; gap warn only (no auto re-redirect — Shine lockout)
- Seed-recover after long offline / cold restart: typically &lt;1–2 s with last-seed tier
