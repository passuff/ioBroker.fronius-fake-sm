'use strict';

/**
 * Smoke-run without js-controller: Modbus + optional Growatt OpenAPI.
 *
 * Usage:
 *   node test/manual-run-standalone.js --port 1502 --token <openapi-token> [--device-sn SN] [--device-type min] [--plant-id ID] [--poll-s 60] [--e-offset 0]
 */

const path = require('path');
const { GrowattOpenApiClient } = require(path.join(__dirname, '..', 'lib', 'growattOpenApi'));
const { Smoother } = require(path.join(__dirname, '..', 'lib', 'smoother'));
const { FroniusModbusServer } = require(path.join(__dirname, '..', 'lib', 'modbusServer'));

function arg(name, fallback) {
    const i = process.argv.indexOf(name);
    if (i >= 0 && process.argv[i + 1]) {
        return process.argv[i + 1];
    }
    return fallback;
}

async function main() {
    const port = Number(arg('--port', 1502));
    const token = String(arg('--token', ''));
    const deviceSn = String(arg('--device-sn', 'FRJ7CJD0S7'));
    const deviceType = String(arg('--device-type', 'min'));
    const plantId = String(arg('--plant-id', '10053900'));
    const pollS = Number(arg('--poll-s', 60));
    const eOffset = Number(arg('--e-offset', 0));

    const smoother = new Smoother({ eTotalOffsetKwh: eOffset });
    const modbus = new FroniusModbusServer({
        host: '0.0.0.0',
        port,
        fakeUniqueId: 3,
        log: console.log,
        error: console.error,
    });
    await modbus.start();

    let lastSample = { power_w: 0, e_total_kwh: null, u1: 237, f: 50 };
    const client = token
        ? new GrowattOpenApiClient({
              token,
              deviceSn,
              deviceType,
              plantId,
              log: console.log,
          })
        : null;

    async function poll() {
        if (!client) {
            return;
        }
        try {
            lastSample = await client.fetch();
            console.log(
                `sample power=${lastSample.power_w.toFixed(1)} W eTotal=${lastSample.e_total_kwh.toFixed(2)}`,
            );
        } catch (err) {
            console.error('poll failed', err.message);
        }
    }

    await poll();
    setInterval(poll, pollS * 1000);

    setInterval(() => {
        const r = smoother.update(lastSample.power_w, lastSample.e_total_kwh, undefined, 5);
        const meter = modbus.updateFromMeter({
            powerW: r.powerW,
            eProducedKwh: r.eProducedKwh,
            u1: lastSample.u1 || 237,
            u2: 237,
            u3: 239,
            f: lastSample.f || 50,
        });
        console.log(
            `modbus pt=${r.powerW.toFixed(1)} e=${r.eProducedKwh.toFixed(3)} i1=${meter.i1.toFixed(2)}`,
        );
    }, 5000);

    console.log(`Standalone Fake SM on :${port} (pass --token for live cloud)`);
}

main().catch((err) => {
    console.error(err);
    throw err;
});
