'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const {inspect}=require('./refund.cjs'),fixtures=require('./fixtures.json');
test('independent return/refund fixtures preserve exact paid caps and credit-only receipt boundaries',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
});
test('credit-only does not require unknown physical receipt but cannot bypass failed evidence or disputes',()=>{
  const base=fixtures.cases[0].input;
  assert.equal(inspect({...base,receiptEvidence:'unknown'}).state,'evidence-incomplete');
  assert.equal(inspect({...base,category:'credit-only',receiptEvidence:'unknown'}).state,'refund-owner-review');
  for(const f of ['fundsEvidence','policyEvidence','receiptEvidence']) {
    assert.equal(inspect({...base,category:'credit-only',[f]:'fail'}).state,'evidence-review-blocked');
  }
  assert.deepEqual(inspect({...base,paidAmount:'0.03',usedAmount:'0.01',requestAmount:'0.02'}),{
    remainingCents:2,afterRequestCents:0,physicalReceiptRequired:true,state:'refund-owner-review'
  });
  assert.equal(inspect({...base,paidAmount:'0',usedAmount:'0',requestAmount:'0'}).afterRequestCents,0);
});
test('missing money, excessive precision, overconsumed funds and unsupported advance-credit mode block',()=>{
  const base=fixtures.cases[0].input;
  for(const field of ['paidAmount','usedAmount','requestAmount']) {
    for(const value of ['',null,undefined,-1,'0.001',Infinity,true])assert.throws(()=>inspect({...base,[field]:value}));
  }
  assert.throws(()=>inspect({...base,usedAmount:'100.01'}));
  assert.throws(()=>inspect({...base,category:'advance-credit'}));
  assert.throws(()=>inspect({...base,policyEvidence:'configured'}));
});
test('sealed offline assets do not fabricate native credit notes, payment execution or cloud latency',()=>{
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),r=JSON.parse(bytes);
  assert.equal(r.provenance,'synthetic');assert.equal(r.native_credit_note,null);assert.equal(r.payment_execution,null);assert.equal(r.live_latency_ms,null);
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
