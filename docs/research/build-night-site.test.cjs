'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{inventory,landing,fragment,insert,gitBlob}=require('./build-night-site.cjs');
test('public manifest contains only sealed relative assets and no execution state',()=>{
  const data=inventory();
  assert.equal(data.provenance,'synthetic');
  assert.ok(!JSON.stringify(data).includes('copilot-worktrees'));
  for(const r of data.rounds)assert.equal(r.assets.find(a=>a.name==='report.json').sha256,r.report_sha256);
});
test('landing replaces workbench-only links and retains local bilingual/filter/evidence paths',()=>{
  const data=inventory(),html=landing(data,'en','index.zh-CN.html','manifest.json');
  assert.ok(html.includes('href="index.zh-CN.html"'));
  assert.ok(html.includes('href="manifest.json"'));
  assert.ok(!html.includes('href="report.json"'));
  assert.ok(!html.includes('href="cards.en.html"'));
  assert.equal((html.match(/class="panel night-scenario"/g)||[]).length,data.rounds.length);
  assert.ok(html.includes("connect-src 'none'"));
});
test('native navigation insertion preserves unrelated content and rejects ambiguous reruns',()=>{
  const data=inventory(),base='before<div class="proj">existing</div>after',block=fragment('project','en',data);
  const updated=insert(base,block,'<div class="proj">');
  assert.equal(updated.replace(block,''),base);
  assert.throws(()=>insert(updated,block,'<div class="proj">'));
  assert.throws(()=>insert('missing',block,'<div class="proj">'));
  assert.equal(gitBlob(Buffer.from('hello\n')),'ce013625030ba8dba906f756967f9e9ca394464a');
});
