'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const {inspect}=require('./aging.cjs'),fixtures=require('./fixtures.json'),base=fixtures.cases[0].input;
test('sealed aging fixtures keep two as-of controls and evidence states distinct',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
});
test('due-date boundaries, leap dates and known zero do not imply collections approval',()=>{
  for(const [date,days,bucket] of [['2026-11-05',-1,'current'],['2026-11-06',0,'current'],['2026-11-07',1,'1-30'],['2026-12-06',30,'1-30'],['2026-12-07',31,'31-60'],['2027-01-05',60,'31-60'],['2027-01-06',61,'61-90'],['2027-02-04',90,'61-90'],['2027-02-05',91,'91+']]){
    const r=inspect({...base,agingAsOf:date});assert.equal(r.daysPastDue,days);assert.equal(r.bucket,bucket);
  }
  assert.equal(inspect({...base,dueDate:'2024-02-29',agingAsOf:'2024-03-01'}).daysPastDue,1);
  assert.equal(inspect({...base,openAmount:'0',releaseEvidence:'fail'}).state,'evidence-review-blocked');
  assert.equal(inspect({...base,dispute:'unknown'}).state,'evidence-incomplete');
  assert.equal(inspect({...base,postingDate:'2026-12-06'}).inBalanceCutoff,true);
});
test('missing, impossible dates, unsupported evidence and subcent balances are rejected',()=>{
  for(const field of ['postingDate','dueDate','balanceAsOf','agingAsOf']){
    for(const value of ['',null,undefined,'2026-02-29','2026-13-01','2026-12-00','2026-12-06T00:00:00Z','1899-12-31',true])assert.throws(()=>inspect({...base,[field]:value}));
  }
  for(const value of ['',null,undefined,-1,'0.001','0.00000001',Infinity,true])assert.throws(()=>inspect({...base,openAmount:value}));
  for(const field of ['balanceEvidence','releaseEvidence','dispute'])assert.throws(()=>inspect({...base,[field]:'approved'}));
});
test('bilingual assets retain six sections, seven cards, offline scripts and report seal',()=>{
  const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
  const bytes=fs.readFileSync(path.join(__dirname,'report.json')),digest=crypto.createHash('sha256').update(bytes).digest('hex');
  const report=JSON.parse(bytes);assert.equal(report.provenance,'synthetic');assert.equal(report.live_query_latency_ms,null);assert.equal(report.native_snapshot_reproduced,false);
  for(const lang of ['en','zh-CN']){
    assert.equal((read(`selection-faq.${lang}.md`).match(/^## /gm)||[]).length,6);
    const cards=read(`cards.${lang}.html`);assert.equal((cards.match(/<article class="card"/g)||[]).length,7);assert.ok(cards.includes(digest));assert.ok(cards.includes("default-src 'none'; style-src 'unsafe-inline'"));assert.ok(!/<script\b|<img\b|https?:\/\/[^<]*src=/i.test(cards));
    const page=read(`workbench.${lang}.html`);assert.ok(page.includes("default-src 'none'"));for(const m of page.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
  }
  assert.ok(read('architecture.svg').includes('width="2400" height="1500"'));
});
