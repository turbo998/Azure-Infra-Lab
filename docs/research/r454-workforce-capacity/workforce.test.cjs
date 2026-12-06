'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const {inspect}=require('./workforce.cjs'),fixtures=require('./fixtures.json');
test('independent workforce fixtures preserve worker/FTE grains, signed gaps and overfunded shares',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
});
test('empty funding is undefined, explicit zero staffing is zero percent and evidence still gates review',()=>{
  const base=fixtures.cases[0].input;
  assert.deepEqual(inspect({...base,headcount:0,occupiedPositions:0,fundedUnits:0,staffedUnits:0}),{
    headcount:0,occupiedPositions:0,gapUnits:0,staffedPct:null,state:'funding-baseline-review'
  });
  assert.equal(inspect({...base,headcount:0,occupiedPositions:0,staffedUnits:0}).staffedPct,0);
  for(const f of ['snapshotEvidence','scopeEvidence']) {
    assert.equal(inspect({...base,[f]:'fail'}).state,'evidence-review-blocked');
    assert.equal(inspect({...base,[f]:'unknown'}).state,'evidence-incomplete');
  }
  assert.equal(inspect({...base,snapshotEvidence:'unknown',scopeEvidence:'fail'}).state,'evidence-review-blocked');
});
test('missing counts or hundredth-FTE units and inconsistent occupied populations block',()=>{
  const base=fixtures.cases[0].input;
  for(const field of ['headcount','occupiedPositions','fundedUnits','staffedUnits']) {
    for(const value of ['',null,undefined,-1,0.5,Infinity,1000000001,true])assert.throws(()=>inspect({...base,[field]:value}));
  }
  assert.throws(()=>inspect({...base,headcount:0}));
  assert.throws(()=>inspect({...base,occupiedPositions:0}));
  assert.throws(()=>inspect({...base,scopeEvidence:'exported'}));
});
test('sealed offline assets do not fabricate native headcount, worker productivity or latency',()=>{
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),r=JSON.parse(bytes);
  assert.equal(r.provenance,'synthetic');assert.equal(r.native_headcount,null);assert.equal(r.worker_productivity_score,null);assert.equal(r.live_latency_ms,null);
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
