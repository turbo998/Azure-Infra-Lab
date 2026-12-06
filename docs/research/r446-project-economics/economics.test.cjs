'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const vm=require('node:vm');
const {inspect}=require('./economics.cjs'),fixtures=require('./fixtures.json');
test('independent project forecasts preserve exact cents and the unrounded policy boundary',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
  assert.equal(fixtures.cases[2].expected.projectedMarginBps,fixtures.cases[3].expected.projectedMarginBps);
  assert.notEqual(fixtures.cases[2].expected.state,fixtures.cases[3].expected.state);
});
test('failed baseline/scope evidence blocks and zero revenue does not invent a percentage',()=>{
  const base=fixtures.cases[0].input;
  for(const f of ['baselineEvidence','scopeEvidence'])assert.equal(inspect({...base,[f]:'fail'}).state,'forecast-review-blocked');
  assert.equal(inspect({...base,revenue:0}).projectedMarginBps,null);
  const loss=inspect({...base,revenue:50000});
  assert.equal(loss.projectedMarginCents,-4000000);assert.equal(loss.state,'sponsor-review-required');
});
test('missing money, excessive precision and invalid policy states do not default to zero',()=>{
  const base=fixtures.cases[0].input;
  for(const f of ['budget','actual','remaining','revenue'])for(const value of ['',null,undefined,-1,0.001,Infinity,1000000001]) {
    assert.throws(()=>inspect({...base,[f]:value}));
  }
  assert.throws(()=>inspect({...base,budget:0}));
  for(const minMarginBps of ['',null,undefined,-1,0.5,10001])assert.throws(()=>inspect({...base,minMarginBps}));
  assert.throws(()=>inspect({...base,scopeEvidence:'approved'}));
});
test('bilingual assets retain synthetic accounting limitations, offline policy and sealed digest',()=>{
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),report=JSON.parse(bytes);
  assert.equal(report.provenance,'synthetic');assert.equal(report.cloud_latency_ms,null);
  const digest=crypto.createHash('sha256').update(bytes).digest('hex');
  for(const lang of ['en','zh-CN']) {
    const cards=fs.readFileSync(path.join(__dirname,`cards.${lang}.html`),'utf8');
    assert.equal((cards.match(/class="card"/g)||[]).length,7);assert.ok(cards.includes(digest));
    assert.ok(cards.includes("default-src 'none'; style-src 'unsafe-inline'"));
    const page=fs.readFileSync(path.join(__dirname,`workbench.${lang}.html`),'utf8');
    assert.ok(page.includes("connect-src 'none'"));
    for(const match of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
      assert.doesNotThrow(()=>new vm.Script(match[1]),`${lang}: generated interactive script must parse`);
    }
    assert.equal((fs.readFileSync(path.join(__dirname,`selection-faq.${lang}.md`),'utf8').match(/^## /gm)||[]).length,6);
  }
});
