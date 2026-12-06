'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const {inspect}=require('./allocation.cjs'),fixtures=require('./fixtures.json'),base=fixtures.cases[0].input;
test('sealed allocation fixtures conserve invoice cents without hiding residuals',()=>{
  for(const c of fixtures.cases){const r=inspect(c.input);assert.deepEqual(r,c.expected,c.id);assert.equal(r.aCents+r.bCents+r.residualCents,Math.round(Number(c.input.billedAmount)*100));}
});
test('scaled units, large exact products and zero usage keep allocation policy explicit',()=>{
  assert.deepEqual(inspect({...base,totalUnits:2000,workloadAUnits:1200,workloadBUnits:400}),{...inspect(base),unassignedUnits:400});
  const large=inspect({...base,billedAmount:'999999999.99',totalUnits:1000000000,workloadAUnits:999999999,workloadBUnits:1});
  assert.equal(large.aCents,99999999899);assert.equal(large.bCents,99);assert.equal(large.residualCents,1);
  assert.equal(inspect({...base,billedAmount:'0',invoiceEvidence:'fail'}).state,'evidence-review-blocked');
  assert.equal(inspect({...base,totalUnits:0,workloadAUnits:0,workloadBUnits:0,coverageEvidence:'unknown'}).state,'evidence-incomplete');
});
test('missing, subcent, invalid units and overlapping scope reject explicitly',()=>{
  for(const value of ['',null,undefined,-1,'0.001','0.00000001',Infinity,true])assert.throws(()=>inspect({...base,billedAmount:value}));
  for(const field of ['totalUnits','workloadAUnits','workloadBUnits'])for(const value of ['',null,undefined,-1,1.5,1e10,true])assert.throws(()=>inspect({...base,[field]:value}));
  assert.throws(()=>inspect({...base,workloadBUnits:41}),/cannot exceed/);
  assert.throws(()=>inspect({...base,totalUnits:0}),/cannot exceed/);
  for(const field of ['invoiceEvidence','coverageEvidence'])assert.throws(()=>inspect({...base,[field]:'approved'}));
});
test('bilingual assets retain six sections, offline scripts, seven cards and report seal',()=>{
  const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),digest=crypto.createHash('sha256').update(bytes).digest('hex'),report=JSON.parse(bytes);
  assert.equal(report.provenance,'synthetic');assert.equal(report.live_query_latency_ms,null);assert.equal(report.native_billing_reproduced,false);
  for(const lang of ['en','zh-CN']){
    assert.equal((read(`selection-faq.${lang}.md`).match(/^## /gm)||[]).length,6);
    const cards=read(`cards.${lang}.html`);assert.equal((cards.match(/<article class="card"/g)||[]).length,7);assert.ok(cards.includes(digest));assert.ok(cards.includes("default-src 'none'; style-src 'unsafe-inline'"));assert.ok(!/<script\b|<img\b/i.test(cards));
    const page=read(`workbench.${lang}.html`);assert.ok(page.includes("default-src 'none'"));for(const m of page.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
  }
  assert.ok(read('architecture.svg').includes('width="2400" height="1500"'));
});
