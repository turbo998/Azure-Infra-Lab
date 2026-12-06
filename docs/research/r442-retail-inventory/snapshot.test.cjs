'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {fields,inspect}=require('./snapshot.cjs');
const fixtures=require('./fixtures.json');
test('snapshot boundary fixtures preserve exact limit, stale handling and negative deficits',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected);
  assert.equal(inspect({...fixtures.cases[0].input,ageSeconds:60}).state,'reservation-api-check-required');
});
test('missing and invalid stock, order and freshness policy block output',()=>{
  for(const f of fields)for(const value of ['',null,undefined,-1,0.5,Infinity,true,'invalid'])assert.throws(()=>inspect({...fixtures.cases[0].input,[f]:value}));
  assert.throws(()=>inspect({...fixtures.cases[0].input,order:0}));
  assert.throws(()=>inspect({...fixtures.cases[0].input,maxAgeSeconds:0}));
});
test('forecast and inbound are not silently counted as confirmed on-hand stock',()=>{
  const input=fixtures.cases[0].input;
  assert.deepEqual(inspect({...input,forecast:100000,inbound:100000}),inspect(input));
  assert.ok(!inspect(input).state.includes('approved'));
});
test('bilingual assets retain sealed synthetic evidence and offline policies',()=>{
  const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
  const bytes=fs.readFileSync(path.join(__dirname,'report.json'));
  const digest=crypto.createHash('sha256').update(bytes).digest('hex');
  for(const lang of ['en','zh-CN']) {
    const html=fs.readFileSync(path.join(__dirname,`cards.${lang}.html`),'utf8');
    assert.equal((html.match(/class="card"/g)||[]).length,7);
    assert.ok(html.includes(digest));
    assert.ok(!/<script/i.test(html));
    assert.equal((fs.readFileSync(path.join(__dirname,`selection-faq.${lang}.md`),'utf8').match(/^## /gm)||[]).length,6);
    assert.ok(fs.readFileSync(path.join(__dirname,`workbench.${lang}.html`),'utf8').includes("connect-src 'none'"));
  }
  assert.equal(JSON.parse(bytes).cloud_latency_ms,null);
});
