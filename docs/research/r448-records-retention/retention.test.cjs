'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const {inspect}=require('./retention.cjs'),fixtures=require('./fixtures.json');
test('independent records fixtures preserve exact day boundary, legal holds and explicit zero age',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
});
test('elapsed duration cannot repair active holds or failed policy/copy evidence',()=>{
  const base=fixtures.cases[1].input;
  for(const f of ['policyEvidence','copiesEvidence'])assert.equal(inspect({...base,ageDays:1000000,[f]:'fail'}).state,'disposal-review-blocked');
  assert.equal(inspect({...base,ageDays:1000000,hold:'active',copiesEvidence:'unknown'}).state,'hold-active-blocked');
});
test('missing days, zero policy, unsupported holds and fractional/invalid values block output',()=>{
  const base=fixtures.cases[1].input;
  for(const f of ['ageDays','policyDays'])for(const value of ['',null,undefined,-1,0.5,Infinity,1000001,true]) {
    assert.throws(()=>inspect({...base,[f]:value}));
  }
  assert.throws(()=>inspect({...base,policyDays:0}));
  assert.throws(()=>inspect({...base,hold:'none'}));
  assert.throws(()=>inspect({...base,copiesEvidence:'approved'}));
});
test('offline bilingual assets seal no deletion, legal guarantee or measured purge latency',()=>{
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),r=JSON.parse(bytes);
  assert.equal(r.provenance,'synthetic');assert.equal(r.legal_guarantee,null);assert.equal(r.copy_purge_latency_ms,null);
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
