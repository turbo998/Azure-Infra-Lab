'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const {inspect}=require('./experiment.cjs'),fixtures=require('./fixtures.json');
test('independent two-arm fixtures normalize unequal cohorts and preserve reversal sign',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
});
test('positive observed differences cannot repair failed consent, assignment or outcome-window evidence',()=>{
  const base=fixtures.cases[0].input;
  for(const f of ['assignmentEvidence','windowEvidence'])assert.equal(inspect({...base,[f]:'fail'}).state,'inference-review-blocked');
  assert.equal(inspect({...base,consentEvidence:'fail',assignmentEvidence:'unknown'}).state,'activation-review-blocked');
  assert.equal(inspect({...base,aAssigned:1000000,aConverted:100000,bAssigned:1000000,bConverted:120000}).observedDifferencePp,2);
});
test('zero/missing cohorts, impossible conversions and noninteger counts block output',()=>{
  const base=fixtures.cases[0].input;
  for(const f of ['aAssigned','aConverted','bAssigned','bConverted'])for(const value of ['',null,undefined,-1,0.5,Infinity,1000001,true]) {
    assert.throws(()=>inspect({...base,[f]:value}));
  }
  for(const f of ['aAssigned','bAssigned'])assert.throws(()=>inspect({...base,[f]:0}));
  assert.throws(()=>inspect({...base,aConverted:1001}));
  assert.throws(()=>inspect({...base,windowEvidence:'approved'}));
});
test('bilingual assets seal descriptive rates without causal, confidence or latency claims',()=>{
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),r=JSON.parse(bytes);
  assert.equal(r.provenance,'synthetic');assert.equal(r.causal_effect,null);
  assert.equal(r.confidence_band,null);assert.equal(r.cloud_latency_ms,null);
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
