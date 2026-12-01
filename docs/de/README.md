# ioBroker.fronius-fake-sm (Deutsch)

Leichter **Fake Fronius Smart Meter** (Modbus TCP) für **Fronius GEN24** als Sekundär-/Erzeugerzähler. Datenquelle: **Growatt OpenAPI** (Cloud) oder optional **lokaler ShineWiFi-X-Proxy** auf TCP `:5279`.

**Nebeneffekt:** Gleichzeitig ein **schneller Growatt-Adapter** — Messwerte der Anlage/WR in ioBroker über Cloud OpenAPI/Shine (und optional lokalen Stick-Proxy) **ohne Custom-Firmware** auf dem Stick (kein Grott/Custom-FW nötig für den Cloud-Pfad).

**Umfang:** **v1 nur Growatt** als Fremd-WR. Weitere Wechselrichter-Hersteller sind optional später geplant (gleicher Fake-Fronius-SM → Gen24-Pfad).

Englische Projekt-README (Changelog, License): [../../README.md](../../README.md).

## Unterstützte Hardware

### Growatt — Cloud (Default)

- Stick-Modell weitgehend egal, solange die Anlage in Shine / OpenAPI Daten liefert.
- USB-X-Dongles (ShineWiFi-X, ShineLAN-X, …) an WR mit USB-Rundbuchse.

### Growatt — Lokal (`:5279`)

| Status | Hardware |
|--------|----------|
| **Unterstützt (getestet)** | **ShineWiFi-X** |
| **Erwartet** | **ShineLAN-X** |
| **Nicht unterstützt** | ShineWiLan-X2 / Wifi-X2, ShineWiFi-S / RS232 |

### Fronius

- **Nur GEN24** (Primo/Symo) als **Sekundärzähler** / Erzeugerzähler, Location/Unit typisch **3**, Port **502**, Login **Techniker**.
- Kein Primärzähler (Adresse 1), kein Datamanager-2.0-Ziel.

## Einrichtung (Kurz)

1. Adapter in der ioBroker-Admin-Oberfläche installieren und Instanz anlegen.
2. Tab **Fremd-WR**: Growatt → Datenweg Cloud oder Lokal.
3. Cloud: OpenAPI-Token (oder Shine-Login) → Geräte suchen → Feeders markieren.
4. Lokal: Shine-Login → Stick wählen → Umleiten.
5. Tab **Modbus / Fronius**: Gen24 suchen → Unit-ID und ioBroker-IP wie am Gen24 (Techniker).

## Bekannte Limits

- Gen24-UI / Solar API langsamer als 1 s Modbus.
- Stick verlässt abends oft den Proxy; nur Gap-Warnung (kein Auto-Re-Redirect wegen Shine-Lockout).
- Nach kaltem Adapter-Restart: AES Seed-Recover typisch unter 1–2 s.
