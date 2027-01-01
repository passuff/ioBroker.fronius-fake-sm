'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const LANGS = ['de', 'es', 'fr', 'it', 'nl', 'pl', 'pt', 'ru', 'uk', 'zh-cn'];
/** English copies tagged with a language suffix, e.g. "… · IT" or "… [it]" */
const FAKE_MARKER = /( · [A-Z]{2}| \[[a-z]{2}(-[a-z]{2})?\])$/;
/** Names/units may be identical in every language; whole phrases may not. */
const MAX_IDENTICAL_WORDS = 4;

const readJson = rel => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const markup = text => (text.match(/<[^>]+>|%s/g) || []).join('');
const wordCount = text => (text.replace(/<[^>]+>/g, ' ').match(/[A-Za-z]{2,}/g) || []).length;

function checkTranslation(where, lang, en, value) {
    assert.ok(typeof value === 'string' && value.trim(), `${where}: missing ${lang}`);
    assert.ok(!FAKE_MARKER.test(value), `${where}: ${lang} is English with a language marker`);
    assert.strictEqual(markup(value), markup(en), `${where}: ${lang} markup/placeholders differ`);
    if (wordCount(en) > MAX_IDENTICAL_WORDS) {
        assert.notStrictEqual(value, en, `${where}: ${lang} not translated`);
    }
}

function checkInlineTexts(node, where) {
    if (!node || typeof node !== 'object') {
        return;
    }
    if (typeof node.en === 'string') {
        for (const lang of LANGS) {
            checkTranslation(where, lang, node.en, node[lang]);
        }
        return;
    }
    for (const [key, child] of Object.entries(node)) {
        checkInlineTexts(child, `${where}/${key}`);
    }
}

for (const dir of ['admin/i18n', 'src-admin/src/i18n']) {
    const en = readJson(`${dir}/en.json`);
    for (const lang of LANGS) {
        const translated = readJson(`${dir}/${lang}.json`);
        for (const key of Object.keys(en)) {
            checkTranslation(`${dir}: ${key.slice(0, 60)}`, lang, en[key], translated[key]);
        }
    }
}

checkInlineTexts(readJson('admin/jsonConfig.json'), 'jsonConfig');

const { desc, news } = readJson('io-package.json').common;
checkInlineTexts(desc, 'desc');
checkInlineTexts(news, 'news');

console.log('i18nTranslations.test.js OK');
