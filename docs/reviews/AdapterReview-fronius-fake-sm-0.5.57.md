**Report generated:** 2026-12-03 15:45:00
**Adapter:** ioBroker.fronius-fake-sm
**Version reviewed:** 0.5.57
**Repository:** https://github.com/passuff/ioBroker.fronius-fake-sm (tag v0.5.57 / main post-review fixes)
**Previous review:** none
**Checklist version:** ioBroker Adapter Checklist V3.5
**Skill version:** 1.24.0
**Reviewer:** Claude Sonnet 4.6 / automated review

## Status of Previous Review Findings

No previous review. Findings from this first pass that were fixed before attaching the report are noted under PASS / OBSERVATIONS; remaining items stay in ACTIONABLE FINDINGS.

## Full Re-Review Results (Checklist V3.5)

#### ✅ PASS items

- [x] README in English with adapter purpose, configuration, hardware scope, and manufacturer links (Fronius, Growatt)
- [x] README does not instruct GitHub/`npm install` installation; license text present (MIT)
- [x] No paid-license hints in documentation
- [x] Unique adapter icon `admin/fronius-fake-sm.png` (PNG magic matches `.png`)
- [x] `package.json` / `io-package.json` core metadata: name, version, authors with valid email, MIT `licenseInformation.type=free`, `engines.node` `>=22`, no `npm install` lifecycle hooks that do real work
- [x] `common.type=energy`, `connectionType=cloud` / `dataSource=poll` consistent with default Growatt OpenAPI feed (local path documented)
- [x] Author/copyright aligned across `package.json`, `io-package.json`, README, LICENSE (`Passuff <passuff@gmail.com>`)
- [x] Instance `info.connection` uses `indicator.connected` correctly for the adapter instance
- [x] State roles used for meter/local/info numeric/text states are listed in stateroles.md
- [x] Role/attribute constraints OK for read-only meter and info states
- [x] adminTab: Not present — nothing to check
- [x] Admin UI uses jsonConfig (`adminUI.config=json`)
- [x] Plain JS layout: `main.js` + `lib/`; `package.json` `main` points to `main.js`
- [x] No unused `onObjectChange` handler
- [x] Writable inverter settings subscribed and handled; `onStateChange` ignores `ack===true` for own states
- [x] HTTP/HTTPS requests set timeouts
- [x] Daemon polling uses setTimeout-style scheduling for cloud poll / smooth tick
- [x] Sensitive fields in `encryptedNative` / `protectedNative`; tokens/passwords not logged as values
- [x] No direct Redis access; no sudo/npm runtime install
- [x] No bundled binary executables in adapter sources
- [x] Object dump present (`docs/object-dump/fronius-fake-sm.0.json`): live Admin/REST shape with `acl`/`from`/`val` for `fronius-fake-sm.0`
- [x] Dynamic object parents for inverter variables created before children
- [x] Object IDs use English path segments
- [x] Secondary English docs exist; German user guide at `docs/de/README.md`
- [x] `inverter` parent is `folder` (not channel) so devices are not nested under a channel
- [x] Device serials sanitized for object IDs (`sanitizeDeviceSn`)
- [x] Prune skips objects with non-empty `common.custom`
- [x] Writable `onOff`/`acCharge` use `role: level` with numeric 0/1 (not invalid `switch`+number)
- [x] Writable `clock` uses `role: text`
- [x] Poll/smooth intervals clamped to ≤ 2,147,483,647 ms in code
- [x] Fire-and-forget async uses `fireAndLog` / `.catch` on reviewed poll/baseline paths
- [x] Custom admin component requires `admin >= 8.0.0`
- [x] Key user-facing status labels / workflow strings default to English

#### 🔴 ACTIONABLE FINDINGS

#### Untranslated copies in `io-package.json`

- [ ] `common.desc` for languages other than `en`/`de` copies the English sentence unchanged. `common.news["0.5.55"]` leaves English text for several locales (some only append `[lang]`). Translate real sentences or remove stub news entries.

#### Untranslated copies in admin UI translations

- [ ] `admin/jsonConfig.json` and `admin/i18n/{ru,pt,nl,it,es,pl,uk,zh-cn}.json` still contain many English phrases copied into non-English keys. Provide real translations for natural-language labels/help texts (cognates/brand tokens like “Port”, “Modbus”, “OpenAPI” are fine).

#### Residual German in longer Admin/sendTo help texts

- [ ] Some long `lib/stickMessages.js` / setup help strings remain German for historical Admin UX. Prefer English defaults or full i18n objects (`en`+`de`) for remaining MSG.* entries used in sendTo replies.

#### Documentation directory naming `docs/` vs `doc/`

- [ ] Repository uses `docs/` (referenced from `io-package.json` `common.docs`). Official adapter-docs guide prefers `doc/` with language subdirs. Rename is deferred to avoid breaking links in an open Latest review; track as follow-up.

#### ⚠️ OBSERVATIONS

#### Adapter modifies its own `system.adapter.<instance>` native

- Intentional for config persistence / encryptedNative migration (`lib/persistNative.js`, bootstrap). Restart side-effects documented in README/ADRs.

#### Object dump is states-heavy

- Live dump includes state objects with values; parent folder/device/channel rows may be sparse depending on REST export. Hierarchy for `inverter.*` validated from source.

#### Soft hygiene (non-blocking)

- Root `tsconfig.json` + `@tsconfig/node22`, weekly Dependabot, Dependabot auto-merge workflow added. No `manual-review` release-script plugin (would block unattended publish).
