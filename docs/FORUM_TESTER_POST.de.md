# Forum-Post (Tester) — Copy & paste

**Kategorie:** Tester → …nicht in offiziellem Repo  
**Titel:** `Test Adapter fronius-fake-sm v0.5.x`  
**Forum:** https://forum.iobroker.net/category/ (Unterkategorie „…nicht in offiziellem Repo“)

---

Hallo,

ich suche Tester für einen neuen Adapter:

**ioBroker.fronius-fake-sm** — leichter Fake Fronius Smart Meter (Modbus TCP) für Gen24 als Erzeugerzähler / Sekundärzähler. Datenquelle v1: **Growatt OpenAPI (Cloud)** oder optional **lokaler ShineWiFi-X-Proxy** (`:5279`).

## Aktuelle Testversion

- Version: **0.5.55** (GitHub `main`)
- GitHub: https://github.com/passuff/ioBroker.fronius-fake-sm
- Issue/Feedback: https://github.com/passuff/ioBroker.fronius-fake-sm/issues/1
- npm / Latest: noch nicht (Forum-Validierung zuerst)

## Installation

Im ioBroker-Admin → Adapter → **von GitHub / eigener URL**:

```
https://github.com/passuff/ioBroker.fronius-fake-sm/tarball/main
```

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
- Nach kaltem Adapter-Restart: AES Seed-Recover typisch &lt;1–2 s
- Linux Port 502 oft `setcap` / Privilegien nötig
- Registermap angelehnt an pelle8 Fake-SM (**kein Fork**)

Feedback gerne hier oder als GitHub Issue. Danke!

*(Optional / freiwillig: Wer den Adapter hilfreich findet und etwas zurückgeben möchte — [PayPal](https://paypal.me/MichaelHeckler). Der Adapter bleibt kostenlos.)*
