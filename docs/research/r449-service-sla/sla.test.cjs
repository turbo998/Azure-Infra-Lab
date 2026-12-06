'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const {inspect}=require('./sla.cjs'),fixtures=require('./fixtures.json');
test('independent minute fixtures distinguish wall clock, exact budget and native SLA failure',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
});
test('failed/unknown calendar or KPI evidence overrides reported minute budget',()=>{
  for(const c of [fixtures.cases[0],fixtures.cases[3]]) {
    for(const f of ['calendarEvidence','kpiEvidence']) {
      assert.equal(inspect({...c.input,[f]:'fail'}).state,'evidence-review-blocked');
      assert.equal(inspect({...c.input,[f]:'unknown'}).state,'evidence-incomplete');
    }
  }
});
test('null native duration is not zero; inconsistent windows and invalid minutes are rejected',()=>{
  const base=fixtures.cases[2].input;
  for(const f of ['wallMinutes','eligibleMinutes','targetMinutes'])for(const value of ['',null,undefined,-1,0.5,Infinity,1000001,true])assert.throws(()=>inspect({...base,[f]:value}));
  assert.throws(()=>inspect({...base,targetMinutes:0}));
  assert.throws(()=>inspect({...base,eligibleMinutes:121}));
  assert.throws(()=>inspect({...base,kpiEvidence:'native-success'}));
});
test('sealed offline decks do not invent native status, breach rate or live latency',()=>{
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),r=JSON.parse(bytes);
  assert.equal(r.provenance,'synthetic');assert.equal(r.native_sla_status,null);assert.equal(r.breach_rate_pct,null);assert.equal(r.live_latency_ms,null);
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
