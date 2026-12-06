'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const {inspect}=require('./identity.cjs'),fixtures=require('./fixtures.json');
test('independent candidate fixtures never approve identity merge or new-record creation',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
});
test('one candidate cannot repair unknown/failed anchors, scope or field conflicts',()=>{
  const base=fixtures.cases[0].input;
  for(const f of ['anchorEvidence','scopeEvidence']) {
    assert.equal(inspect({...base,[f]:'fail'}).state,'evidence-review-blocked');
    assert.equal(inspect({...base,[f]:'unknown'}).state,'evidence-incomplete');
  }
  assert.equal(inspect({...base,fieldConflict:'unknown'}).state,'evidence-incomplete');
  assert.equal(inspect({...base,fieldConflict:'detected',anchorEvidence:'unknown'}).state,'conflicting-fields-review-blocked');
});
test('blank count is not zero; fractional/invalid counts and unsupported conflict states block',()=>{
  const base=fixtures.cases[0].input;
  for(const value of ['',null,undefined,-1,0.5,Infinity,1000001,true])assert.throws(()=>inspect({...base,candidateCount:value}));
  assert.throws(()=>inspect({...base,fieldConflict:'safe'}));
  assert.throws(()=>inspect({...base,scopeEvidence:'approved'}));
});
test('offline sealed assets do not fabricate precision, native merge or latency evidence',()=>{
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),r=JSON.parse(bytes);
  assert.equal(r.provenance,'synthetic');assert.equal(r.match_precision_pct,null);assert.equal(r.native_crm_merge,null);assert.equal(r.live_latency_ms,null);
  const digest=crypto.createHash('sha256').update(bytes).digest('hex');
  for(const lang of ['en','zh-CN']) {
    const cards=fs.readFileSync(path.join(__dirname,`cards.${lang}.html`),'utf8');
    assert.equal((cards.match(/class="card"/g)||[]).length,7);assert.ok(cards.includes(digest));
    assert.ok(cards.includes("default-src 'none'; style-src 'unsafe-inline'"));
    const page=fs.readFileSync(path.join(__dirname,`workbench.${lang}.html`),'utf8');
    assert.ok(page.includes("connect-src 'none'"));
    for(const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g))assert.doesNotThrow(()=>new vm.Script(m[1]));
    assert.equal((fs.readFileSync(path.join(__dirname,`selection-faq.${lang}.md`),'utf8').match(/^## /gm)||[]).length,6);
  }
});
