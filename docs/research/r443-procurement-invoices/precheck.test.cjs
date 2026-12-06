'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {fields,inspect}=require('./precheck.cjs'),fixtures=require('./fixtures.json');
test('independent invoice precheck fixtures preserve exact tolerance and consumed receipts',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected);
});
test('unknown or suspected duplicates never become approved payments',()=>{
  const input=fixtures.cases[0].input;
  assert.equal(inspect({...input,duplicateCheck:'suspected'}).state,'duplicate-review-required');
  assert.equal(inspect({...input,duplicateCheck:'unknown'}).state,'duplicate-evidence-required');
  assert.equal(inspect(input).state,'ap-review-required');
});
test('invalid inputs block and cumulative receipt deficits remain visible',()=>{
  for(const field of fields)for(const value of ['',null,undefined,-1,0.5,Infinity,true])assert.throws(()=>inspect({...fixtures.cases[0].input,[field]:value}));
  assert.throws(()=>inspect({...fixtures.cases[0].input,poUnitCents:0}));
  assert.throws(()=>inspect({...fixtures.cases[0].input,toleranceBps:10001}));
  const r=inspect({...fixtures.cases[0].input,previouslyInvoicedQty:21});
  assert.equal(r.receiptBalance,-1);
  assert.equal(r.state,'receipt-exception-required');
});
test('bilingual offline assets preserve null observations and report digest',()=>{
  const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
  const bytes=fs.readFileSync(path.join(__dirname,'report.json'));
  const digest=crypto.createHash('sha256').update(bytes).digest('hex');
  for(const lang of ['en','zh-CN']) {
    const cards=fs.readFileSync(path.join(__dirname,`cards.${lang}.html`),'utf8');
    assert.equal((cards.match(/class="card"/g)||[]).length,7);
    assert.ok(cards.includes(digest));
    assert.ok(!/<script/i.test(cards));
    assert.equal((fs.readFileSync(path.join(__dirname,`selection-faq.${lang}.md`),'utf8').match(/^## /gm)||[]).length,6);
    assert.ok(fs.readFileSync(path.join(__dirname,`workbench.${lang}.html`),'utf8').includes("connect-src 'none'"));
  }
  assert.equal(JSON.parse(bytes).extraction_accuracy,null);
});
