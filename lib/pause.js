'use strict';

const timersPromises = require('node:timers/promises');

/**
 * Resolve after ms. Prefers adapter.delay() so pending waits are cancelled on unload;
 * plain helpers without an adapter (unit tests, standalone tools) use node:timers/promises.
 *
 * @param {number} ms
 * @param {{ delay?: (ms: number) => Promise<void> } | null} [adapter]
 * @returns {Promise<void>}
 */
function pause(ms, adapter) {
    if (adapter && typeof adapter.delay === 'function') {
        return adapter.delay(ms);
    }
    return timersPromises.setTimeout(ms).then(() => undefined);
}

module.exports = { pause };
