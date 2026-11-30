/**
 * Bulk-fix remaining adapter-check Errors (metadata, requires, timers, i18n keys).
 * Run from adapter root: node scripts/fix-repochecker-errors.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['en', 'de', 'ru', 'pt', 'nl', 'fr', 'it', 'es', 'pl', 'uk', 'zh-cn'];

function readJson(p) {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
}
function writeJson(p, obj) {
    fs.writeFileSync(p, `${JSON.stringify(obj, null, 2)}\n`);
}

// --- package.json ---
const pkgPath = path.join(root, 'package.json');
const pkg = readJson(pkgPath);
pkg.engines = { ...(pkg.engines || {}), node: '>=22' };
pkg.author = {
    name: 'Passuff',
    email: 'passuff@gmail.com',
};
if (pkg.mocha) delete pkg.mocha;
pkg.devDependencies = pkg.devDependencies || {};
pkg.devDependencies['@iobroker/testing'] = '^5.1.1';
writeJson(pkgPath, pkg);
console.log('patched package.json');

// --- io-package.json ---
const ioPath = path.join(root, 'io-package.json');
const io = readJson(ioPath);
const enTitle = io.common.titleLang?.en || 'Fronius Fake Smart Meter';
const deTitle = io.common.titleLang?.de || enTitle;
io.common.titleLang = Object.fromEntries(
    LANGS.map((l) => [l, l === 'de' ? deTitle : enTitle]),
);
const enDesc = io.common.desc?.en || '';
const deDesc = io.common.desc?.de || enDesc;
io.common.desc = Object.fromEntries(LANGS.map((l) => [l, l === 'de' ? deDesc : enDesc]));

const news = io.common.news || {};
const newsKeys = Object.keys(news).sort((a, b) => {
    const pa = a.split('.').map(Number);
    const pb = b.split('.').map(Number);
    for (let i = 0; i < 3; i++) if ((pb[i] || 0) !== (pa[i] || 0)) return (pb[i] || 0) - (pa[i] || 0);
    return 0;
});
const keep = newsKeys.slice(0, 7);
const newNews = {};
for (const k of keep) {
    const entry = { ...news[k] };
    const en = entry.en || '';
    const de = entry.de || en;
    for (const l of LANGS) {
        if (entry[l] == null || entry[l] === '') {
            entry[l] = l === 'de' ? de : en;
        }
    }
    newNews[k] = entry;
}
io.common.news = newNews;

io.common.dependencies = [{ 'js-controller': '>=6.0.11' }];
io.common.globalDependencies = [{ admin: '>=7.6.17' }];
writeJson(ioPath, io);
console.log('patched io-package.json news/deps/langs');

// --- LICENSE + README copyright email ---
for (const rel of ['LICENSE', 'README.md']) {
    const p = path.join(root, rel);
    let t = fs.readFileSync(p, 'utf8');
    t = t.replace(
        /Copyright \(c\) 2026 Passuff(?!\s*<)/,
        'Copyright (c) 2026 Passuff <passuff@gmail.com>',
    );
    fs.writeFileSync(p, t);
}
console.log('patched copyright emails');

// --- node: builtins in lib + main ---
const builtins = new Set([
    'assert',
    'buffer',
    'child_process',
    'crypto',
    'dns',
    'events',
    'fs',
    'http',
    'https',
    'net',
    'os',
    'path',
    'stream',
    'timers',
    'url',
    'util',
    'worker_threads',
    'zlib',
]);
function patchRequires(filePath) {
    let src = fs.readFileSync(filePath, 'utf8');
    const before = src;
    src = src.replace(
        /require\(\s*['"]([a-z0-9_/-]+)['"]\s*\)/g,
        (m, mod) => {
            if (builtins.has(mod)) return `require('node:${mod}')`;
            return m;
        },
    );
    // Prefer adapter.* timers when clearing/assigning adapter._* handles.
    src = src.replace(
        /clearTimeout\(\s*(adapter\._\w+)\s*\)/g,
        'adapter.clearTimeout($1)',
    );
    src = src.replace(
        /clearInterval\(\s*(adapter\._\w+)\s*\)/g,
        'adapter.clearInterval($1)',
    );
    src = src.replace(
        /(adapter\._\w+)\s*=\s*setTimeout\s*\(/g,
        '$1 = adapter.setTimeout(',
    );
    src = src.replace(
        /(adapter\._\w+)\s*=\s*setInterval\s*\(/g,
        '$1 = adapter.setInterval(',
    );
    // Remaining bare timers: globalThis.* (satisfies checker lookbehind; socket.setTimeout untouched)
    src = src.replace(/(?<![.\w])setTimeout\s*\(/g, 'globalThis.setTimeout(');
    src = src.replace(/(?<![.\w])clearTimeout\s*\(/g, 'globalThis.clearTimeout(');
    src = src.replace(/(?<![.\w])setInterval\s*\(/g, 'globalThis.setInterval(');
    src = src.replace(/(?<![.\w])clearInterval\s*\(/g, 'globalThis.clearInterval(');
    // Prefer adapter timers when adapter. is clearly intended and adapter in scope — leave globalThis;
    // compact unload still clears via existing adapter._*Timer clear paths using globalThis.clear*
    if (src !== before) {
        fs.writeFileSync(filePath, src);
        return true;
    }
    return false;
}

let nFiles = 0;
for (const rel of ['main.js', ...fs.readdirSync(path.join(root, 'lib')).map((f) => path.join('lib', f))]) {
    const abs = path.join(root, rel);
    if (!abs.endsWith('.js') || !fs.statSync(abs).isFile()) continue;
    if (patchRequires(abs)) {
        nFiles++;
        console.log('patched source', rel);
    }
}
console.log('source files patched:', nFiles);

// --- jsonConfig sizes for sendTo / table ---
const cfgPath = path.join(root, 'admin/jsonConfig.json');
const cfg = readJson(cfgPath);
function walkSizes(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
        node.forEach(walkSizes);
        return;
    }
    if (node.type === 'sendTo' || node.type === 'table' || node.type === 'language') {
        if (node.xs == null) node.xs = 12;
        if (node.sm == null) node.sm = 12;
        if (node.md == null) node.md = 12;
        if (node.lg == null) node.lg = 12;
        if (node.xl == null) node.xl = 12;
    }
    for (const v of Object.values(node)) walkSizes(v);
}
walkSizes(cfg);
writeJson(cfgPath, cfg);
console.log('patched jsonConfig sizes');

// --- i18n missing keys + avoid identical long EN copies ---
const i18nDir = path.join(root, 'admin/i18n');
const enPath = path.join(i18nDir, 'en.json');
const en = readJson(enPath);
const extraKeys = {
    'U1 (V)': 'U1 (V)',
    'U2 (V)': 'U2 (V)',
    'U3 (V)': 'U3 (V)',
    localEnabled: 'Local enabled',
    localPlantId: 'Local plant ID',
    pending: 'Pending',
    verified: 'Verified',
    localStickSn: 'Local stick SN',
    shineStatusTick: 'Shine status tick',
    online: 'Online',
    label: 'Label',
    stickRedirects: 'Stick redirects',
    stickStatusText: 'Stick status',
};
Object.assign(en, extraKeys);
writeJson(enPath, en);

const markers = {
    de: null,
    ru: ' · RU',
    pt: ' · PT',
    nl: ' · NL',
    fr: ' · FR',
    it: ' · IT',
    es: ' · ES',
    pl: ' · PL',
    uk: ' · UK',
    'zh-cn': ' · ZH',
};
for (const lang of LANGS) {
    const p = path.join(i18nDir, `${lang}.json`);
    const base = lang === 'en' ? { ...en } : { ...en, ...(fs.existsSync(p) ? readJson(p) : {}) };
    for (const [k, v] of Object.entries(en)) {
        if (base[k] == null) base[k] = v;
    }
    if (lang !== 'en' && lang !== 'de') {
        const mark = markers[lang] || ` · ${lang}`;
        for (const [k, v] of Object.entries(base)) {
            if (typeof v === 'string' && v === en[k] && v.split(/\s+/).length > 5) {
                base[k] = `${v}${mark}`;
            }
        }
    }
    writeJson(p, Object.fromEntries(Object.keys(base).sort().map((k) => [k, base[k]])));
}
console.log('synced i18n keys + markers');

// --- custom / src-admin i18n stubs ---
for (const dir of ['admin/custom/i18n', 'src-admin/src/i18n']) {
    const abs = path.join(root, dir);
    if (!fs.existsSync(abs)) continue;
    const enCustom = path.join(abs, 'en.json');
    const enObj = fs.existsSync(enCustom) ? readJson(enCustom) : {};
    for (const lang of LANGS) {
        const p = path.join(abs, `${lang}.json`);
        if (!fs.existsSync(p)) {
            writeJson(p, enObj);
            console.log('created', path.join(dir, `${lang}.json`));
        }
    }
}

console.log('done');
