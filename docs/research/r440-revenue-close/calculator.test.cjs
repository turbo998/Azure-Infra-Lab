'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { fields, calculate } = require('./calculator.cjs');
const fixtures = require('./fixtures.json');

test('independent synthetic totals cover baseline, dual run and labor sensitivity', () => {
  for (const fixture of fixtures.cases) assert.deepEqual(calculate(fixture.input), fixture.expected);
});

test('every missing subtotal blocks output, but explicit zero is valid', () => {
  const input = fixtures.cases[0].input;
  for (const field of [...fields, 'migration', 'horizon', 'dual']) {
    for (const value of ['', ' ', null, undefined]) {
      assert.throws(() => calculate({ ...input, [field]: value }), /required/);
    }
  }
  const zero = Object.fromEntries(fields.map(field => [field, 0]));
  assert.equal(calculate({ ...zero, migration: 0, horizon: 1, dual: 0 }).horizonCents, 0);
});

test('reject negative, nonfinite, over-precision and invalid transition durations', () => {
  const input = fixtures.cases[0].input;
  for (const value of [-1, Infinity, NaN, 'abc', 1e10, true, {}, 1.001, 1e-8, '0.290000001', '999999999.99999999', '1e2']) {
    assert.throws(() => calculate({ ...input, compute: value }));
  }
  for (const [field, value] of [['horizon', 0], ['horizon', 121], ['horizon', 1.5], ['dual', 13], ['dual', -1], ['dual', 0.5]]) {
    assert.throws(() => calculate({ ...input, [field]: value }));
  }
});

test('decimal amounts preserve cents and equivalent input order does not change totals', () => {
  const input = { ...fixtures.cases[0].input, compute: '0.10', storage: '0.20' };
  assert.equal(calculate(input).recurringCents, 120030);
  assert.deepEqual(calculate(Object.fromEntries(Object.entries(input).reverse())), calculate(input));
  const zero = Object.fromEntries(fields.map(field => [field, 0]));
  for (const [value, expected] of [['0.29', 29], ['.50', 50], ['999999999.99', 99999999999]]) {
    assert.equal(calculate({ ...zero, compute: value, migration: 0, horizon: 1, dual: 0 }).horizonCents, expected);
  }
});

test('all generated assets preserve provenance, offline policies and source digest', () => {
  const reportBytes = fs.readFileSync(path.join(__dirname, 'report.json'));
  const report = JSON.parse(reportBytes);
  const digest = require('node:crypto').createHash('sha256').update(reportBytes).digest('hex');
  assert.equal(report.provenance, 'synthetic');
  assert.equal(report.cloud_latency_ms, null);
  for (const lang of ['en', 'zh-CN']) {
    const cards = fs.readFileSync(path.join(__dirname, `cards.${lang}.html`), 'utf8');
    assert.equal((cards.match(/class="card"/g) || []).length, 7);
    assert.ok(cards.includes(digest));
    assert.ok(cards.includes("default-src 'none'; style-src 'unsafe-inline'"));
    assert.ok(!/<script|<iframe|<img/i.test(cards));
    const workbench = fs.readFileSync(path.join(__dirname, `workbench.${lang}.html`), 'utf8');
    assert.ok(workbench.includes("connect-src 'none'"));
    assert.ok(!/<script[^>]+src=|<link[^>]+href=/i.test(workbench));
    assert.ok(workbench.includes('role="status"'));
    const guide = fs.readFileSync(path.join(__dirname, `selection-faq.${lang}.md`), 'utf8');
    assert.equal((guide.match(/^## /gm) || []).length, 6);
  }
});
