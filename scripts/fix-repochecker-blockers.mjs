/**
 * Patch jsonConfig responsive sizes + expand select option labels to all i18n langs.
 * Run from adapter root: node scripts/fix-repochecker-blockers.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfgPath = path.join(root, 'admin/jsonConfig.json');
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));

const LANGS = ['en', 'de', 'ru', 'pt', 'nl', 'fr', 'it', 'es', 'pl', 'uk', 'zh-cn'];

function expandLabel(label) {
    if (label == null) return label;
    if (typeof label === 'string') {
        const o = {};
        for (const l of LANGS) o[l] = label;
        return o;
    }
    if (typeof label === 'object') {
        const en = label.en || label.de || Object.values(label)[0] || '';
        const o = { ...label };
        for (const l of LANGS) {
            if (o[l] == null || o[l] === '') o[l] = en;
        }
        return o;
    }
    return label;
}

function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
        node.forEach(walk);
        return;
    }
    if (node.type && ['select', 'staticText', 'number', 'text', 'checkbox', 'password', 'state'].includes(node.type)) {
        if (node.xs == null) node.xs = 12;
        if (node.sm == null) node.sm = node.xs === 12 ? 12 : 6;
        if (node.md == null) node.md = node.sm;
        if (node.lg == null) node.lg = node.md;
        if (node.xl == null) node.xl = node.lg;
    }
    if (node.type === 'state' && node.xs !== 12) {
        node.xs = 12;
    }
    if (Array.isArray(node.options)) {
        for (const opt of node.options) {
            if (opt && opt.label != null) opt.label = expandLabel(opt.label);
        }
    }
    if (node.label != null && typeof node.label === 'object') {
        node.label = expandLabel(node.label);
    }
    if (node.text != null && typeof node.text === 'object') {
        node.text = expandLabel(node.text);
    }
    if (node.help != null && typeof node.help === 'object') {
        node.help = expandLabel(node.help);
    }
    for (const v of Object.values(node)) walk(v);
}

walk(cfg);

// Hidden native bag: json type is invalid for jsonConfig schema
if (cfg?.items?.source?.items?.stickRedirects) {
    delete cfg.items.source.items.stickRedirects;
}
if (cfg?.tabs?.items?.source?.items?.stickRedirects) {
    delete cfg.tabs.items.source.items.stickRedirects;
}

fs.writeFileSync(cfgPath, `${JSON.stringify(cfg, null, 2)}\n`);
console.log('patched', cfgPath);
