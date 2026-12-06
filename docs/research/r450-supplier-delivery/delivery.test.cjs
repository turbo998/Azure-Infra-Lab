'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const {inspect}=require('./delivery.cjs'),fixtures=require('./fixtures.json');
test('independent same-marginal fixtures differ in joint OTIF and preserve empty versus explicit zero',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
  assert.equal(inspect(fixtures.cases[1].input).jointOtifPct-inspect(fixtures.cases[0].input).jointOtifPct,20);
});
test('intersection and marginal counts must describe one coherent line population',()=>{
  const base=fixtures.cases[0].input;
  for(const bothLines of [5,9])assert.throws(()=>inspect({...base,bothLines}));
  assert.throws(()=>inspect({...base,onTimeLines:11}));
  assert.throws(()=>inspect({...base,inFullLines:11}));
  assert.throws(()=>inspect({...fixtures.cases[3].input,bothLines:1}));
});
test('missing counts do not become zero and cost/strong rates cannot repair failed evidence',()=>{
  const base=fixtures.cases[1].input;
  for(const f of ['eligibleLines','onTimeLines','inFullLines','bothLines'])for(const value of ['',null,undefined,-1,0.5,Infinity,1000001,true])assert.throws(()=>inspect({...base,[f]:value}));
  for(const f of ['promiseEvidence','populationEvidence']) {
    assert.equal(inspect({...base,[f]:'fail'}).state,'evidence-review-blocked');
    assert.equal(inspect({...base,[f]:'unknown'}).state,'evidence-incomplete');
  }
  assert.throws(()=>inspect({...base,populationEvidence:'complete'}));
});
test('offline bilingual assets seal reported intersections, not native risk or live performance',()=>{
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),r=JSON.parse(bytes);
  assert.equal(r.provenance,'synthetic');assert.equal(r.native_erp_metric,null);assert.equal(r.forecast_failure_probability,null);assert.equal(r.live_latency_ms,null);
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
