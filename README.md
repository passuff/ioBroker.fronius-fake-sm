# ioBroker.fronius-fake-sm

[![NPM version](https://img.shields.io/npm/v/iobroker.fronius-fake-sm.svg)](https://www.npmjs.com/package/iobroker.fronius-fake-sm)
[![Downloads](https://img.shields.io/npm/dm/iobroker.fronius-fake-sm.svg)](https://www.npmjs.com/package/iobroker.fronius-fake-sm)
![Number of Installations](https://iobroker.live/badges/fronius-fake-sm-installed.svg)
[![Donate](https://img.shields.io/badge/paypal-donate-blue.svg?logo=paypal)](https://paypal.me/MichaelHeckler)

Lightweight **Fake Fronius Smart Meter** (Modbus TCP) for **Fronius GEN24** as secondary / producer meter. Data comes from **Growatt OpenAPI** (cloud) or an optional **local ShineWiFi-X stick proxy** on TCP `:5279`.

**Side benefit:** it is also a **fast Growatt adapter** — useful plant/inverter readings in ioBroker via cloud OpenAPI/Shine (and optional local stick proxy) **without flashing custom firmware** on the stick (no Grott/custom FW required for the cloud path).

**Scope:** **v1 supports Growatt only** as the external inverter source. Other manufacturers may follow later (same Fake Fronius SM → Gen24 path).

One adapter process:

1. Polls Growatt OpenAPI (default) or receives local stick traffic
2. Smooths power and integrates energy (anti Solar.web spikes)
3. Serves Modbus TCP with a Fronius TS65A-3 style register map (inspired by [pelle8/Fake-Fronius-Smartmeter](https://github.com/pelle8/Fake-Fronius-Smartmeter); **not a fork**)

No Mosquitto, no Blockly, no `growatt.0`, no external Python Fake-SM, no stick custom firmware for cloud polling.

German user guide: [docs/de/README.md](docs/de/README.md). Developer notes: [DEVELOPMENT.md](DEVELOPMENT.md).

## Supported hardware

v1 is **Growatt → Fake Fronius SM → Gen24** only. Stick requirements differ by data path.

### Growatt — Cloud (default)

- Stick model largely **does not matter** as long as the plant reports data in Shine / OpenAPI.
- USB-X dongles (ShineWiFi-X, ShineLAN-X, ShineLink-X, …) fit inverters with the round USB port: MIN / MIC / MOD / MID / MAX, SPH with **UP** on the type label.
- **Not** the same dongle family for the local proxy: RS232 sticks (ShineWiFi-S, older ShineLAN, SPH/SPA without UP, S-series) and off-grid SPF (ShineWiFi-F). Those can still feed **cloud** if they already appear in Shine.

### Growatt — Local (`:5279` stick proxy)

| Status | Hardware |
|--------|----------|
| **Supported (tested)** | **ShineWiFi-X** — Growatt TCP `:5279`, SoftAP `:5280`, Shine remote SERVERIP |
| **Expected, not tested here** | **ShineLAN-X** — same cloud TCP `:5279` / server-IP redirect (Grott community); SoftAP / setup UI may differ |
| **Not supported** | ShineWiLan-X2 / ShineWiFi-X2 (local Modbus `:502`), ShineWiFi-S / RS232, ShineLink LANbox as its own setup path, custom-flash firmware as a product requirement |

Local binary parse is tuned for **TLX / MIN**-like records. Cloud OpenAPI accepts more device type slugs. Stick firmware **3.1.1.7** uses AES after a `0x41` handshake; the adapter derives the session key and decrypts when possible.

### Fronius

- **Supported:** Primo / Symo **GEN24** with a **secondary** meter: type *Fronius Smart Meter (TCP)*, application **producer meter**, location/unit typically **3**, port **502**, **Technician** login.
- Emulates a TS65A-3-style register map. A physical Fronius Smart Meter is **not** required.
- **Not a target:** older Symo/Primo + Datamanager 2.0 without the Gen24 components UI; Fake SM as **primary** meter (Modbus address **1**).

## Manufacturer docs

- [Fronius Solar API / Gen24](https://www.fronius.com/en/solar-energy/installers-partners/technical-data/all-products/system-monitoring/open-interfaces/fronius-solar-api)
- [Growatt OpenAPI](https://www.growatt.com/) / Shine server (`server.growatt.com`)

## Why it stays light

| Do | Don't |
|----|--------|
| One OpenAPI call every 60–300 s | 115 states every 2 s |
| `setStateChanged` + deadband (~10 states) | Unconditional `setState` storms |
| Modbus answers from RAM | MQTT keepalive + Fake-SM restart loop |
| Night throttle when \|P\|≈0 | Busy-loop if cloud is slow |

Cloud APIs have **no push** — polling discovers changes. States and Modbus are decoupled: Fronius always sees live registers; ioBroker only writes when values change.

## Configuration

Install the adapter from the ioBroker Admin (Adapters). Create an instance, then use the two tabs: **External inverter** (source + Polling / inverter variables) → **Modbus / Fronius**.

1. Tab **External inverter**: manufacturer **Growatt** (v1), then data path **Cloud** or **Local**
2. Collapsible **Polling preset**: choose OpenAPI / Shine / Local → **Apply** (instance running)
3. **Cloud**: OpenAPI **token** (or Shine login) → Search devices → tick feeders
4. **Local**: Shine web user/password → Connect cloud → pick stick → Redirect stick
5. Collapsible **Inverter variables**: enable datapoints under `inverter.<SN>`
6. Tab **Modbus / Fronius**: Gen24 steps → search Gen24 → Unit ID + ioBroker IP (same values as on Gen24 as Technician)

**Port 502:** Gen24 usually requires TCP 502. On Linux you may need `cap_net_bind_service` for Node, or another privileged bind setup.

### Gen24: add Fake SM as secondary meter

**Technician login is required** (Customer cannot add or edit secondary meters).

1. Open `https://<Gen24-IP>` → log in as **Technician**
2. **Device configuration → Components → Add component**
3. Enter **ioBroker IP**, **Port 502**, free **Modbus address** (default **3**; never 1 = primary RTU)
4. Use the **same Modbus address** in the adapter
5. Application: **Producer meter**, Category: **Inverter**; leave the rest default

Adapter defaults after Fronius LAN search: port `502`, Modbus address `3`, Location `3`, listen `0.0.0.0`.

`connectionType` / `dataSource` are `cloud` / `poll` because the default feed is Growatt OpenAPI. The optional local stick proxy is documented above and in the admin UI.

### Polling presets

| Preset | `pollIntervalS` | `nightPollIntervalS` | `smoothIntervalS` (Fake SM) | `emaTauS` |
|--------|-----------------|----------------------|-----------------------------|---------|
| **OpenAPI** (slowest) | 120 | 300 | 5 | 20 |
| **Shine** login | 60 (≥30 floor) | 300 | 5 | 20 |
| **Local** stick | 300 (cloud fallback only) | 600 | **1** | **3** |

Fake-SM at **1 s** is the useful maximum for Gen24 Modbus holding registers. Gen24 typically polls FC3 in bursts (~5–6 s), and the web UI / Solar API can lag further — 1 s Modbus does **not** mean 1 Hz in the Fronius UI. Local preset uses a shorter EMA (`emaTauS=3`) so registers track stick pac within a few seconds.

### Energy continuity (eTotal / Fake-SM)

On every adapter / ioBroker restart the instance first reads the Gen24 Solar API (`GetMeterRealtimeData`, meter with `Meter_Location_Current` = Fake Location, usually **3**) and takes `EnergyReal_WAC_Sum_Produced` (Wh→kWh) as truth. Fake-SM Modbus continues from that value.

Default **Auto baselines**: each enabled Growatt device locks an `eBaseline` on the first valid eTotal; Fake-SM energy is `Σ max(eTotal − baseline, 0)`. If Gen24 is unreachable, `lastPublishedEProduced` / `meter.eProduced` is the fallback.

### Local realtime / proxy

Local redirects the stick to this host (`:5279`). Forward keeps Growatt cloud fed. OpenAPI token is **not** required for the local path.

For Growatt the adapter always listens on `:5279` with cloud forward, even when the data path is **Cloud**, so an already redirected stick reconnects after an adapter or ioBroker reinstall.

- A bind failure is a warning only (e.g. port already used by Grott); Cloud OpenAPI/Shine polling continues.
- Stick sessions: at most one TCP session per stick (zombies replaced after WiFi drops).
- Evening stick gaps on the proxy are expected; the adapter warns and does **not** auto re-redirect (Shine lockout risk).

### Known limits

- Gen24 UI / Solar API update slower than 1 s Modbus
- Stick often leaves the local proxy in the evening; gap warn only (no auto re-redirect)
- After a cold adapter restart, seed-recover for AES stick sessions is typically under 1–2 s

## Donate

Free adapter. If it helps you, a voluntary donation is welcome.

[![Donate with PayPal](admin/paypal-donate-button.png)](https://paypal.me/MichaelHeckler)

## Changelog
<!--
  Placeholder for the next version (at the beginning of the line):
  ### **WORK IN PROGRESS**
-->
### **WORK IN PROGRESS**

- (Passuff) Dependencies updated (jsmodbus 5, adapter-core 3.5, admin build with vite 8)

### 0.5.59 (2027-01-01)

- (Passuff) Complete admin translations for all supported languages
- (Passuff) Inverter serials in object ids are restricted to `a-zA-Z0-9_-`

### 0.5.58 (2026-12-03)

- (Passuff) Object structure: `inverter` is now a folder; existing installs are migrated from channel (device must not sit below a channel)
- (Passuff) Latest review fixes: sanitized inverter serial in object ids, safer orphan pruning, state roles, English default texts, admin >= 8.0.0

### 0.5.57 (2026-12-01)

- (Passuff) Repochecker fixes: ESLint/Prettier with lint in CI, adapter-core 3.4.x, adapter.delay() instead of custom sleep helpers, news cleanup, dependabot

### 0.5.56 (2026-12-01)

- (Passuff) Validate npm Trusted Publishing via OIDC tag deploy

### 0.5.55

- (Passuff) Faster AES seed-recover (last-seed tier); gap-watch clarification; local Fake-SM powerSmooth 0.5 W; compact-safe config (no process.env)

Older changes: [CHANGELOG_OLD.md](CHANGELOG_OLD.md)

## License

MIT License

Copyright (c) 2026-2027 Passuff <passuff@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
