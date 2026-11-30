'use strict';

const { createRequire } = require('node:module');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..');
const testingPkg = require.resolve('@iobroker/testing/package.json', { paths: [root] });
const req = createRequire(testingPkg);
const mochaBin = req.resolve('mocha/bin/mocha.js');

const args = process.argv.slice(2);
const r = spawnSync(process.execPath, [mochaBin, ...args], {
    stdio: 'inherit',
    cwd: root,
});
process.exitCode = r.status == null ? 1 : r.status;
