'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const {inspect}=require('./retention.cjs'),fixtures=require('./fixtures.json');
test('independent recurring cohorts preserve GRR/NRR, excluded new revenue and zero baseline',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
});
test('loss attribution, missing money and excessive precision cannot become valid retention',()=>{
  const base=fixtures.cases[0].input;
  assert.throws(()=>inspect({...base,churn:'9500.01'}));
  for(const f of ['starting','expansion','contraction','churn','newCustomer'])for(const value of ['',null,undefined,-1,'0.001',Infinity,true])assert.throws(()=>inspect({...base,[f]:value}));
  const oneCent=inspect({...base,starting:'0.03',contraction:'0.01',churn:'0.02',expansion:'0',newCustomer:'0'});
  assert.equal(oneCent.grossRetainedCents,0);assert.equal(oneCent.grrPct,0);assert.equal(oneCent.nrrPct,0);
});
test('strong NRR cannot repair failed/unknown cohort or currency-period evidence',()=>{
  const base=fixtures.cases[0].input;
  for(const f of ['cohortEvidence','currencyPeriodEvidence']) {
    assert.equal(inspect({...base,[f]:'fail'}).state,'evidence-review-blocked');
    assert.equal(inspect({...base,[f]:'unknown'}).state,'evidence-incomplete');
  }
  assert.throws(()=>inspect({...base,cohortEvidence:'approved'}));
});
test('offline sealed assets contain no native accounting, churn prediction or live performance claim',()=>{
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),r=JSON.parse(bytes);
  assert.equal(r.provenance,'synthetic');assert.equal(r.native_finance_revenue,null);assert.equal(r.customer_churn_probability,null);assert.equal(r.live_latency_ms,null);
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
