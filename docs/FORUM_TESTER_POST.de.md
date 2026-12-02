# Forum-Post (Tester) — Copy & paste

**Kategorie:** Deutsch → Tester → **…nicht in offiziellem Repo**  
**Titel:** `Test Adapter fronius-fake-sm v0.5.57`  
**Forum:** https://forum.iobroker.net/category/197/...nicht-in-offiziellem-repo  
**Hinweis:** Wenn du dort nicht posten kannst → @homoran im Chat um Freischaltung bitten.

---

Hallo,

ich suche Tester für einen neuen Adapter: **fronius-fake-sm**.

**Wofür?** Wenn du einen **Fronius GEN24** hast und zusätzlich **Growatt**-WR (oder -Speicher) im Haus, soll der Gen24 die Growatt-Erzeugung sauber als eigenen Erzeugerzähler sehen — z. B. für Solar.web / Lastmanagement / Hybrid-Setups. Dafür braucht man normalerweise einen echten Fronius Smart Meter; dieser Adapter **emuliert** genau so einen Zähler per **Modbus TCP**.

**Was macht er konkret?**
1. Holt die Growatt-Leistung aus der **Cloud (OpenAPI/Shine)** oder optional **lokal** vom Stick (`ShineWiFi-X`, Port `:5279`).
2. Glättet Leistung und führt Energie weiter (weniger Sprünge nach Restart).
3. Stellt dem Gen24 einen **Fake Fronius Smart Meter** als **Sekundärzähler / Erzeugerzähler** bereit (typisch Loc/Unit **3**, Port **502**).

**Nebeneffekt:** Auch ohne Gen24 interessant — der Adapter ist ein **schneller Growatt-Adapter**: Messwerte zügig in ioBroker pollen, **ohne** den Stick mit Custom-Firmware zu flashen (Cloud-Pfad braucht kein Grott/Custom-FW).

**Umfang:** Aktuell **nur Growatt** als Fremd-WR. Weitere Wechselrichter sind optional später denkbar (Fake SM → Gen24 bleibt).

Kein physischer Fronius-SM nötig, kein Mosquitto, kein Blockly, kein separater Python-Fake-SM — alles in **einer** Adapter-Instanz.

## Aktuelle Testversion

- Version: **0.5.57** (npm + GitHub)
- npm: https://www.npmjs.com/package/iobroker.fronius-fake-sm
- GitHub: https://github.com/passuff/ioBroker.fronius-fake-sm
- Issue/Feedback: https://github.com/passuff/ioBroker.fronius-fake-sm/issues/1
- Früherer Latest-PR (geschlossen): https://github.com/ioBroker/ioBroker.repositories/pull/7337
- Neuer Latest-PR: https://github.com/ioBroker/ioBroker.repositories/pull/7354

## Installation

**Variante A — GitHub (sofort, empfohlen für Tester):**  
ioBroker-Admin → Adapter → **von GitHub / eigener URL**:

```
https://github.com/passuff/ioBroker.fronius-fake-sm/tarball/main
```

**Variante B — npm:** Adapter-Suche nach `fronius-fake-sm` (sobald Latest gemerged ist; bis dahin ggf. Custom/GitHub).

Anschließend Instanz anlegen. Hardware-Matrix: README → **Supported hardware**.

## Was bitte testen?

1. Cloud: Token → Geräte suchen → Feed → Leistung/Energie am Fake-SM
2. Gen24: Sekundärzähler Loc/Unit **3**, Port **502**, Technician-Login nötig
3. Adapter-/ioBroker-Restart: Energie-Kontinuität (kein Sprung auf 0, kein Restart-Loop)
4. Optional: lokaler Stick-Pfad (Shine-Login → Online → Stick einrichten) — ideal **ShineWiFi-X**
5. Compact-Mode: Start/Stop/Unload, Ports 502 und 5279 wieder frei

## Hardware (kurz)

- **Cloud:** Stick-Modell egal, solange Shine/OpenAPI Daten liefert
- **Lokal:** **ShineWiFi-X** unterstützt (getestet); **ShineLAN-X** erwartet (gleiches `:5279`-Redirect); **nicht:** ShineWiLan-X2 / Wifi-X2 / Wifi-S
- **Fronius:** nur **Gen24** (Primo/Symo) als Sekundärzähler TCP / Erzeugerzähler — kein Datamanager-2.0-Ziel, kein Primärzähler (Adresse 1)
- Physischer Fronius-SM wird **nicht** benötigt

## Bekannte Limits

- Gen24-UI / Solar API langsamer als 1 s Modbus (1 s Fake-SM ≠ 1 Hz in der Fronius-UI)
- Stick verlässt abends oft den lokalen Proxy; nur Gap-Warnung — **kein** Auto-Re-Redirect (Shine-Lockout)
- Nach kaltem Adapter-Restart: AES Seed-Recover typisch <1–2 s
- Linux Port 502 oft `setcap` / Privilegien nötig
- Registermap angelehnt an pelle8 Fake-SM (**kein Fork**)

Feedback gerne hier oder als GitHub Issue. Danke!

*(Optional / freiwillig: Wer den Adapter hilfreich findet und etwas zurückgeben möchte — [PayPal](https://paypal.me/MichaelHeckler). Der Adapter bleibt kostenlos.)*
