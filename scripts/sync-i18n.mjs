/**
 * Deduplicate i18n JSON keys and ensure all required languages exist.
 * Run: node scripts/sync-i18n.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const i18nDir = path.join(root, 'admin/i18n');
const LANGS = ['en', 'de', 'ru', 'pt', 'nl', 'fr', 'it', 'es', 'pl', 'uk', 'zh-cn'];

function loadLoose(filePath) {
    const raw = fs.readFileSync(filePath, 'utf8');
    const obj = {};
    const re = /"((?:\\.|[^"\\])*)"\s*:\s*"((?:\\.|[^"\\])*)"/g;
    let m;
    while ((m = re.exec(raw)) !== null) {
        obj[JSON.parse(`"${m[1]}"`)] = JSON.parse(`"${m[2]}"`);
    }
    return obj;
}

const cfgPath = path.join(root, 'admin/jsonConfig.json');
const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
if (cfg?.items?.source?.items?.stickRedirects) {
    delete cfg.items.source.items.stickRedirects;
    fs.writeFileSync(cfgPath, `${JSON.stringify(cfg, null, 2)}\n`);
    console.log('removed stickRedirects from jsonConfig');
}

const en = loadLoose(path.join(i18nDir, 'en.json'));
for (const lang of LANGS) {
    const p = path.join(i18nDir, `${lang}.json`);
    let base = { ...en };
    if (lang !== 'en' && fs.existsSync(p)) {
        base = { ...en, ...loadLoose(p) };
    }
    for (const k of Object.keys(en)) {
        if (base[k] == null) base[k] = en[k];
    }
    const sorted = Object.fromEntries(Object.keys(base).sort().map((k) => [k, base[k]]));
    fs.writeFileSync(p, `${JSON.stringify(sorted, null, 2)}\n`);
    console.log('wrote', lang, Object.keys(sorted).length);
}
