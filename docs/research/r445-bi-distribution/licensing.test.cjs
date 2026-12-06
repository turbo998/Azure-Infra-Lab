'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {inspect}=require('./licensing.cjs'),fixtures=require('./fixtures.json');
test('independent audience fixtures preserve F64 role and PPU capacity boundaries',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
});
test('license eligibility never repairs failed access and unknown roles remain null',()=>{
  const base=fixtures.cases[1].input;
  assert.equal(inspect({...base,accessEvidence:'fail'}).state,'access-review-blocked');
  assert.equal(inspect({...base,accessEvidence:'fail',viewerRole:'unknown'}).state,'access-review-blocked');
  assert.equal(inspect({...base,mode:'ppu-only',accessEvidence:'fail'}).state,'access-review-blocked');
  for(const viewerRole of ['unknown','fail']) {
    const r=inspect({...base,viewerRole});
    assert.equal(r.readersFree,null);assert.equal(r.readersPaid,null);
  }
  const empty=inspect({...base,readers:0,viewerRole:'unknown'});
  assert.equal(empty.readersFree,0);assert.equal(empty.readersPaid,0);
});
test('missing counts and invalid evidence/scenarios are not silently accepted',()=>{
  const base=fixtures.cases[0].input;
  for(const f of ['authors','readers'])for(const value of ['',null,undefined,-1,0.5,Infinity,1000001]) {
    assert.throws(()=>inspect({...base,[f]:value}));
  }
  assert.throws(()=>inspect({...base,authors:0}));
  for(const [f,value] of [['mode','trial'],['viewerRole','admin'],['accessEvidence','yes'],['nonBi',true]]) {
    assert.throws(()=>inspect({...base,[f]:value}));
  }
});
test('bilingual assets seal synthetic counts without inventing capacity rates or latency',()=>{
  const bytes=fs.readFileSync(path.join(__dirname,'report.json'));
  const report=JSON.parse(bytes),digest=crypto.createHash('sha256').update(bytes).digest('hex');
  assert.equal(report.provenance,'synthetic');assert.equal(report.capacity_price_usd,null);
  assert.equal(report.cloud_latency_ms,null);
  for(const lang of ['en','zh-CN']) {
    const cards=fs.readFileSync(path.join(__dirname,`cards.${lang}.html`),'utf8');
    assert.equal((cards.match(/class="card"/g)||[]).length,7);
    assert.ok(cards.includes(digest));assert.ok(cards.includes("default-src 'none'; style-src 'unsafe-inline'"));
    const page=fs.readFileSync(path.join(__dirname,`workbench.${lang}.html`),'utf8');
    assert.ok(page.includes("connect-src 'none'"));
    const faq=fs.readFileSync(path.join(__dirname,`selection-faq.${lang}.md`),'utf8');
    assert.equal((faq.match(/^## /gm)||[]).length,6);
  }
});
