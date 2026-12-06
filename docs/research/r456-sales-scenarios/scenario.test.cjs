'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const {inspect}=require('./scenario.cjs'),fixtures=require('./fixtures.json');
test('independent uniform-weight fixtures preserve assumptions, won/open separation and signed target gaps',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
});
test('half-cent scenario weighting rounds up once at basket level and evidence still gates review',()=>{
  const base=fixtures.cases[0].input;
  assert.deepEqual(inspect({...base,wonAmount:'0',openAmount:'0.01',weightPct:50,targetAmount:'0'}),{
    weightedOpenCents:1,scenarioCents:1,targetGapCents:-1,state:'scenario-owner-review'
  });
  assert.deepEqual(inspect({...base,wonAmount:'0',openAmount:'0',weightPct:0,targetAmount:'0'}),{
    weightedOpenCents:0,scenarioCents:0,targetGapCents:0,state:'scenario-owner-review'
  });
  for(const f of ['scopeEvidence','currencyPeriodEvidence']) {
    assert.equal(inspect({...base,[f]:'fail'}).state,'evidence-review-blocked');
    assert.equal(inspect({...base,[f]:'unknown'}).state,'evidence-incomplete');
  }
});
test('missing scenario inputs, unsupported precision and weights outside whole 0..100 block',()=>{
  const base=fixtures.cases[0].input;
  for(const field of ['wonAmount','openAmount','targetAmount']) {
    for(const value of ['',null,undefined,-1,'0.001','0.00000001','0.290000001',Infinity,true])assert.throws(()=>inspect({...base,[field]:value}));
  }
  for(const value of ['',null,undefined,-1,100.01,101,0.5,Infinity,true])assert.throws(()=>inspect({...base,weightPct:value}));
  assert.throws(()=>inspect({...base,scopeEvidence:'calibrated'}));
});
test('sealed offline assets do not fabricate native predictions, win calibration or cloud latency',()=>{
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),r=JSON.parse(bytes);
  assert.equal(r.provenance,'synthetic');assert.equal(r.native_prediction,null);assert.equal(r.win_probability_calibration,null);assert.equal(r.live_latency_ms,null);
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
