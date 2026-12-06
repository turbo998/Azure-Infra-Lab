'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { fields, assess } = require('./readiness.cjs');
const all = value => Object.fromEntries(fields.map(field => [field, value]));

test('unknown evidence never qualifies for review and every failure blocks', () => {
  assert.equal(assess(all('unknown')), 'evidence-incomplete');
  for (const field of fields) {
    assert.equal(assess({ ...all('pass'), [field]: 'unknown' }), 'evidence-incomplete');
    assert.equal(assess({ ...all('unknown'), [field]: 'fail' }), 'blocked');
  }
  assert.equal(assess(all('pass')), 'ready-for-pilot-review');
});
test('invalid or missing states cannot silently authorize a pilot', () => {
  for (const field of fields) for (const value of [undefined, null, '', true, 'approved', 1]) {
    assert.throws(() => assess({ ...all('pass'), [field]: value }), /invalid evidence state/);
  }
});
test('generated bilingual assets retain unknown measurements and sealed provenance', () => {
  const bytes = fs.readFileSync(path.join(__dirname, 'report.json'));
  const report = JSON.parse(bytes);
  const digest = require('node:crypto').createHash('sha256').update(bytes).digest('hex');
  assert.equal(report.provenance, 'synthetic');
  assert.equal(report.cloud_latency_ms, null);
  assert.equal(report.model_accuracy, null);
  for (const lang of ['en','zh-CN']) {
    const cards = fs.readFileSync(path.join(__dirname, `cards.${lang}.html`), 'utf8');
    assert.equal((cards.match(/class="card"/g) || []).length, 7);
    assert.ok(cards.includes(digest));
    assert.ok(cards.includes("default-src 'none'; style-src 'unsafe-inline'"));
    const html = fs.readFileSync(path.join(__dirname, `workbench.${lang}.html`), 'utf8');
    assert.ok(html.includes("connect-src 'none'"));
    assert.ok(!/<script[^>]+src=|<link[^>]+href=/i.test(html));
    assert.equal((fs.readFileSync(path.join(__dirname, `selection-faq.${lang}.md`), 'utf8').match(/^## /gm) || []).length, 6);
  }
});
