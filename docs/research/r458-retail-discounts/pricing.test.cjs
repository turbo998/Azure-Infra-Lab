'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const {inspect}=require('./pricing.cjs'),fixtures=require('./fixtures.json'),base=fixtures.cases[0].input;
test('sealed discount scenarios distinguish price basis, single selection and evidence',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
});
test('stage rounding, zero/full discounts and failed eligibility preserve local boundaries',()=>{
  assert.equal(inspect({...base,discountAPct:21}).priceCents,7110);
  for(const mode of ['sequential','original-base','single-best']){
    assert.equal(inspect({...base,mode,discountAPct:0,discountBPct:0}).priceCents,10000);
    assert.equal(inspect({...base,mode,baseAmount:'0'}).priceCents,0);
  }
  assert.equal(inspect({...base,discountAPct:100,ruleEvidence:'fail'}).state,'evidence-review-blocked');
  assert.equal(inspect({...base,contextEvidence:'unknown'}).state,'evidence-incomplete');
  assert.equal(inspect({...base,baseAmount:'0.01',discountAPct:50,discountBPct:0}).priceCents,1);
  assert.equal(inspect({...base,baseAmount:'999999999.99',discountAPct:0,discountBPct:0}).priceCents,99999999999);
});
test('missing, subcent, invalid percentages and negative original-base scenarios reject explicitly',()=>{
  for(const value of ['',null,undefined,-1,'0.001','0.00000001','0.290000001',Infinity,true])assert.throws(()=>inspect({...base,baseAmount:value}));
  for(const field of ['discountAPct','discountBPct'])for(const value of ['',null,undefined,-1,101,1.5,true])assert.throws(()=>inspect({...base,[field]:value}));
  assert.throws(()=>inspect({...base,mode:'original-base',discountAPct:80,discountBPct:30}),/cannot exceed/);
  for(const field of ['mode','ruleEvidence','contextEvidence'])assert.throws(()=>inspect({...base,[field]:'approved'}));
});
test('bilingual assets retain six sections, offline scripts, seven cards and report seal',()=>{
  const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),digest=crypto.createHash('sha256').update(bytes).digest('hex'),report=JSON.parse(bytes);
  assert.equal(report.provenance,'synthetic');assert.equal(report.live_pricing_latency_ms,null);assert.equal(report.native_engine_reproduced,false);
  for(const lang of ['en','zh-CN']){
    assert.equal((read(`selection-faq.${lang}.md`).match(/^## /gm)||[]).length,6);
    const cards=read(`cards.${lang}.html`);assert.equal((cards.match(/<article class="card"/g)||[]).length,7);assert.ok(cards.includes(digest));assert.ok(cards.includes("default-src 'none'; style-src 'unsafe-inline'"));assert.ok(!/<script\b|<img\b/i.test(cards));
    const page=read(`workbench.${lang}.html`);assert.ok(page.includes("default-src 'none'"));for(const m of page.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
  }
  assert.ok(read('architecture.svg').includes('width="2400" height="1500"'));
});
