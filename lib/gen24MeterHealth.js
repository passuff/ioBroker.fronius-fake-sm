'use strict';

const { httpGetJson } = require('./froniusDiscover');
const { pickSecondaryMeter } = require('./froniusMeterTruth');

const POLL_MS = 45_000;
const MISS_THRESHOLD = 3;
const INVISIBLE_ERR_PREFIX = 'Gen24 sieht Fake-SM';

/**
 * Operator hint: Gen24 secondary meter IP/unit must match Fake-SM Modbus.
 * @param {object} [cfg]
 * @param {number} [location]
 * @returns {string}
 */
function loc3SetupHint(cfg, location) {
    const c = cfg || {};
    const loc = Number(location ?? c.fakeUniqueId ?? 3);
    const unit = Number(c.modbusUnitId ?? c.fakeUniqueId ?? 3);
    const meterIp = String(c.advertisedModbusIp || '').trim();
    if (meterIp) {
        return ` — set Gen24 Loc${loc} meter IP=${meterIp} unit=${unit}`;
    }
    return ` — set Gen24 Loc${loc} meter IP to this host, unit=${unit}`;
}

/**
 * One-shot Solar-API probe for Fake-SM Loc visibility (no energy seeding).
 * @param {import('@iobroker/adapter-core').Adapter & object} adapter
 * @returns {Promise<{ visible: boolean, powerW: number|null, location: number, deviceId: string|null, serial: string, error?: string }>}
 */
async function probeGen24MeterVisibility(adapter) {
    const ip = String(adapter.config.froniusIp || '').trim();
    const location = Number(adapter.config.fakeUniqueId ?? 3);
    if (!ip) {
        return {
            visible: false,
            powerW: null,
            location,
            deviceId: null,
            serial: '',
            error: 'froniusIp missing',
        };
    }
    const url = `http://${ip}/solar_api/v1/GetMeterRealtimeData.cgi?Scope=System`;
    try {
        const { body } = await httpGetJson(url, 5000);
        const data = (body && body.Body && body.Body.Data) || {};
        const picked = pickSecondaryMeter(data, location);
        if (!picked) {
            return {
                visible: false,
                powerW: null,
                location,
                deviceId: null,
                serial: '',
                error: `no Loc${location} in Solar API`,
            };
        }
        const visible = Number(picked.row.Visible) === 1;
        const powerRaw = Number(picked.row.PowerReal_P_Sum);
        const powerW = Number.isFinite(powerRaw) ? Math.round(powerRaw * 10) / 10 : null;
        const details = picked.row.Details || {};
        return {
            visible,
            powerW,
            location: Number(picked.row.Meter_Location_Current ?? location),
            deviceId: picked.deviceId,
            serial: String(details.Serial || ''),
            error: visible ? undefined : `Loc${location} Visible=0`,
        };
    } catch (err) {
        return {
            visible: false,
            powerW: null,
            location,
            deviceId: null,
            serial: '',
            error: String(err && err.message ? err.message : err),
        };
    }
}

/**
 * @param {import('@iobroker/adapter-core').Adapter & object} adapter
 * @param {object} result from probeGen24MeterVisibility
 */
async function applyGen24MeterProbe(adapter, result) {
    const listening = !!(adapter.modbus && adapter.modbus.listening);
    const visible = !!(result && result.visible);
    const prev = adapter._gen24MeterVisible;
    adapter._gen24MeterVisible = visible;

    await adapter.setStateAsync('info.gen24MeterVisible', { val: visible, ack: true });
    if (result && result.powerW != null && Number.isFinite(result.powerW)) {
        await adapter.setStateAsync('info.gen24MeterPower', { val: result.powerW, ack: true });
    }
    if (visible) {
        adapter._gen24MeterMisses = 0;
        await adapter.setStateAsync('info.gen24MeterLastSeen', { val: Date.now(), ack: true });
        if (prev === false) {
            adapter.log.info(
                `Gen24 Fake-SM Loc${result.location} visible again` +
                    (result.serial ? ` SN=${result.serial}` : '') +
                    (result.powerW != null ? ` P=${result.powerW} W` : ''),
            );
        }
        try {
            const st = await adapter.getStateAsync('info.lastError');
            const cur = st && st.val != null ? String(st.val) : '';
            if (cur.startsWith(INVISIBLE_ERR_PREFIX)) {
                await adapter.setStateAsync('info.lastError', { val: '', ack: true });
            }
        } catch {
            // ignore
        }
        return;
    }

    adapter._gen24MeterMisses = (Number(adapter._gen24MeterMisses) || 0) + 1;
    const setupHint = loc3SetupHint(adapter.config, result && result.location);
    const proxyClients = Number(adapter._proxyClientCountLive);
    const noStick = !(proxyClients > 0);
    const msg =
        `Gen24 Fake-SM Loc${result && result.location} not visible (${(result && result.error) || 'unknown'})` +
        (listening ? ' — Modbus still listening' : '') +
        setupHint;
    if (prev === true || prev === undefined) {
        if (noStick) {
            // Idle Gen24 overnight without stick: do not WARN every poll.
            const now = Date.now();
            const last = Number(adapter._loc3QuietWarnAt) || 0;
            if (now - last >= 3600_000) {
                adapter._loc3QuietWarnAt = now;
                adapter.log.debug(`${msg} (no stick at proxy)`);
            }
        } else {
            adapter.log.warn(msg);
        }
    }
    // lastError only when a stick is expected to feed Loc3 (proxy has clients)
    if (!noStick && listening && adapter._gen24MeterMisses >= MISS_THRESHOLD) {
        const errMsg =
            `${INVISIBLE_ERR_PREFIX} Loc${result.location} nicht` +
            (result.error ? ` (${result.error})` : '') +
            setupHint +
            ' — Ampel kann trotzdem grün sein';
        await adapter.setStateAsync('info.lastError', { val: errMsg.slice(0, 240), ack: true });
    }
}

/**
 * @param {import('@iobroker/adapter-core').Adapter & object} adapter
 */
async function refreshGen24MeterVisibility(adapter) {
    if (adapter._stopping || adapter._gen24MeterProbeBusy) {
        return;
    }
    if (!String(adapter.config.froniusIp || '').trim()) {
        return;
    }
    adapter._gen24MeterProbeBusy = true;
    try {
        const result = await probeGen24MeterVisibility(adapter);
        await applyGen24MeterProbe(adapter, result);
    } catch (err) {
        adapter.log.debug(`gen24 meter probe: ${err && err.message ? err.message : err}`);
    } finally {
        adapter._gen24MeterProbeBusy = false;
    }
}

/**
 * @param {import('@iobroker/adapter-core').Adapter & object} adapter
 * @param {{ firstDelayMs?: number, intervalMs?: number }} [opts]
 */
function startGen24MeterMonitor(adapter, opts = {}) {
    stopGen24MeterMonitor(adapter);
    adapter._gen24MeterMisses = 0;
    const first = Math.max(2000, Number(opts.firstDelayMs ?? 15000));
    const every = Math.max(15000, Number(opts.intervalMs ?? POLL_MS));
    adapter._gen24MeterTimer = globalThis.setTimeout(function tick() {
        if (adapter._stopping) {
            return;
        }
        void refreshGen24MeterVisibility(adapter).finally(() => {
            if (!adapter._stopping) {
                adapter._gen24MeterTimer = globalThis.setTimeout(tick, every);
            }
        });
    }, first);
}

/**
 * @param {import('@iobroker/adapter-core').Adapter & object} adapter
 */
function stopGen24MeterMonitor(adapter) {
    if (adapter._gen24MeterTimer) {
        globalThis.clearTimeout(adapter._gen24MeterTimer);
        adapter._gen24MeterTimer = null;
    }
}

module.exports = {
    POLL_MS,
    MISS_THRESHOLD,
    INVISIBLE_ERR_PREFIX,
    loc3SetupHint,
    probeGen24MeterVisibility,
    applyGen24MeterProbe,
    refreshGen24MeterVisibility,
    startGen24MeterMonitor,
    stopGen24MeterMonitor,
};
