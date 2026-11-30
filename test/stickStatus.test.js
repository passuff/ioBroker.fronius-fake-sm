'use strict';

const assert = require('assert');
const {
    deriveStickStatus,
    applyProxyPeerGapWatch,
    PROXY_GAP_WARN_MS,
} = require('../lib/stickStatus');

const snapOffline = deriveStickStatus({
    listOnline: false,
    localConnected: false,
    cfg: {},
});
assert.strictEqual(snapOffline.online, false);
assert.strictEqual(snapOffline.target, 'unknown');
assert.ok(snapOffline.text.startsWith('offline'));

const snapShine = deriveStickStatus({
    listOnline: true,
    lastUpdate: '2026-11-23 09:13:03',
    serverIp: 'server.growatt.com',
    probeLive: true,
    localConnected: false,
    advertisedIp: '192.168.1.19',
    cfg: {},
});
assert.strictEqual(snapShine.online, true);
assert.strictEqual(snapShine.target, 'cloud');
assert.ok(snapShine.text.includes('Growatt-Cloud'));
assert.ok(snapShine.text.includes('09:13:03'));

const snapLocal = deriveStickStatus({
    listOnline: true,
    lastUpdate: '2026-11-23 09:13:03',
    serverIp: '192.168.1.19',
    probeLive: true,
    localConnected: true,
    advertisedIp: '192.168.1.19',
    cfg: { localForwardCloud: true, cloudStickRedirectActive: true },
});
assert.strictEqual(snapLocal.online, true);
assert.strictEqual(snapLocal.target, 'hier');
assert.strictEqual(snapLocal.targetLabel, 'hier (192.168.1.19)');
assert.ok(snapLocal.text.includes('zeigt auf 192.168.1.19'));
assert.ok(snapLocal.text.includes('Cloud-Forward'));
assert.strictEqual(snapLocal.configured, 'umgeleitet auf diesen Host');

const snapProxyOnly = deriveStickStatus({
    listOnline: false,
    localConnected: true,
    advertisedIp: '192.168.1.19',
    cfg: { cloudStickRedirectActive: true },
});
assert.strictEqual(snapProxyOnly.online, true);
assert.strictEqual(snapProxyOnly.target, 'hier');
assert.ok(snapProxyOnly.text.includes('lokal am Proxy'));

// Long redirect/Shine gap without local peer → one warn + status text
{
    const warns = [];
    const adapter = {
        _proxyPeerGoneAt: Date.now() - PROXY_GAP_WARN_MS - 1000,
        _proxyPeerGapWarned: false,
        log: { warn(m) { warns.push(String(m)); } },
    };
    const gap = applyProxyPeerGapWatch(
        adapter,
        deriveStickStatus({
            listOnline: true,
            localConnected: false,
            serverIp: '192.168.1.19',
            probeLive: true,
            advertisedIp: '192.168.1.19',
            localStickSn: 'XGD6CK737N',
            cfg: {},
        }),
    );
    assert.ok(/lange ohne Peer/.test(gap.text), gap.text);
    assert.strictEqual(warns.length, 1);
    applyProxyPeerGapWatch(adapter, gap);
    assert.strictEqual(warns.length, 1, 'warn once');
    applyProxyPeerGapWatch(
        adapter,
        deriveStickStatus({ listOnline: true, localConnected: true, advertisedIp: '192.168.1.19', cfg: {} }),
    );
    assert.strictEqual(adapter._proxyPeerGoneAt, 0);
    assert.strictEqual(adapter._proxyPeerGapWarned, false);

    // Leaving hier clears stale timer (no instant warn on return)
    adapter._proxyPeerGoneAt = Date.now() - PROXY_GAP_WARN_MS - 1000;
    adapter._proxyPeerGapWarned = true;
    applyProxyPeerGapWatch(
        adapter,
        deriveStickStatus({
            listOnline: true,
            localConnected: false,
            serverIp: 'server.growatt.com',
            probeLive: true,
            advertisedIp: '192.168.1.19',
            cfg: {},
        }),
    );
    assert.strictEqual(adapter._proxyPeerGoneAt, 0);
    assert.strictEqual(adapter._proxyPeerGapWarned, false);

    // target=hier without Shine online must not warn / must clear timer
    adapter._proxyPeerGoneAt = Date.now() - PROXY_GAP_WARN_MS - 1000;
    adapter._proxyPeerGapWarned = false;
    const noShine = applyProxyPeerGapWatch(adapter, {
        shineOnline: false,
        localConnected: false,
        online: false,
        target: 'hier',
        text: 'offline · SN X · nicht am Proxy · zeigt auf 192.168.1.19',
        sn: 'XGD6CK737N',
    });
    assert.ok(!/lange ohne Peer/.test(noShine.text || ''), noShine.text);
    assert.strictEqual(adapter._proxyPeerGoneAt, 0);
    assert.strictEqual(warns.length, 1, 'no extra warn without shineOnline');
}

console.log('stickStatus.test.js OK');
