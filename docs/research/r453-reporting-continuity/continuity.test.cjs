'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const {inspect}=require('./continuity.cjs'),fixtures=require('./fixtures.json');
test('independent business recovery fixtures distinguish both budgets from serving evidence',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
});
test('exact zero data-loss target is valid but unknown or failed exercise evidence never approves',()=>{
  const base=fixtures.cases[0].input;
  assert.deepEqual(inspect({...base,gapSeconds:0,rpoSeconds:0,recoverySeconds:1,rtoSeconds:1}),{
    rpoHeadroomSeconds:0,rtoHeadroomSeconds:0,withinReportedTargets:true,state:'within-targets-owner-review'
  });
  for(const f of ['dataEvidence','servingEvidence']) {
    assert.equal(inspect({...base,[f]:'fail'}).state,'evidence-review-blocked');
    assert.equal(inspect({...base,[f]:'unknown'}).state,'evidence-incomplete');
  }
  assert.equal(inspect({...base,dataEvidence:'unknown',servingEvidence:'fail'}).state,'evidence-review-blocked');
});
test('missing duration is not zero; fractional, negative, unsupported and zero-RTO inputs block',()=>{
  const base=fixtures.cases[0].input;
  for(const field of ['gapSeconds','recoverySeconds','rpoSeconds','rtoSeconds']) {
    for(const value of ['',null,undefined,-1,0.5,Infinity,31536001,true])assert.throws(()=>inspect({...base,[field]:value}));
  }
  assert.throws(()=>inspect({...base,rtoSeconds:0}));
  assert.throws(()=>inspect({...base,dataEvidence:'replicated'}));
});
test('offline sealed assets leave native RPO/RTO and cloud recovery latency unmeasured',()=>{
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),r=JSON.parse(bytes);
  assert.equal(r.provenance,'synthetic');assert.equal(r.native_rpo_seconds,null);assert.equal(r.native_rto_seconds,null);assert.equal(r.live_latency_ms,null);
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
