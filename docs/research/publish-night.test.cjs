'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto'),cp=require('node:child_process');
const {assertWindow,treeBytes,mergeNavigation,rawCommit,materializeCommit}=require('./publish-night.cjs');
test('remote-write guard admits only the requested closing window',()=>{
  assert.throws(()=>assertWindow(Date.parse('2026-12-06T21:14:59Z')));
  assert.doesNotThrow(()=>assertWindow(Date.parse('2026-12-06T21:15:00Z')));
  assert.doesNotThrow(()=>assertWindow(Date.parse('2026-12-06T21:45:00Z')));
  assert.throws(()=>assertWindow(Date.parse('2026-12-06T21:45:01Z')));
});
test('API tree serialization exactly reproduces the current Git root tree',()=>{
  const raw=cp.execFileSync('git',['ls-tree','--full-tree','-z','HEAD'],{cwd:__dirname}).toString();
  const entries=raw.split('\0').filter(Boolean).map(line=>{const m=line.match(/^(\d+) (\w+) ([a-f0-9]+)\t(.*)$/);return {mode:m[1],type:m[2],sha:m[3],path:m[4]};});
  const bytes=treeBytes(entries),sha=crypto.createHash('sha1').update(Buffer.from(`tree ${bytes.length}\0`)).update(bytes).digest('hex');
  assert.equal(sha,cp.execFileSync('git',['rev-parse','HEAD^{tree}'],{cwd:__dirname,encoding:'utf8'}).trim());
});
test('navigation overlay preserves concurrent content and rejects changed owned blocks',()=>{
  const block='<!-- enterprise-data-night:start -->\nnew\n<!-- enterprise-data-night:end -->\n';
  const desired='original'+block+'<div class="proj">old</div>';
  const live='concurrent edit<div class="proj">new unrelated entry</div>';
  const merged=mergeNavigation(live,desired,'projects.html');
  assert.equal(merged.replace(block,''),live);
  assert.equal(mergeNavigation(merged,desired,'projects.html'),merged);
  assert.throws(()=>mergeNavigation(merged.replace('\nnew\n','\nchanged\n'),desired,'projects.html'));
});
test('verifying a foreign commit never writes an incomplete graph into the source Git database',()=>{
  const identity={name:'Publication proof test',email:'test@example.invalid',date:'2026-12-06T21:15:00Z'};
  const payload={tree:'1'.repeat(40),parents:['2'.repeat(40)],message:'Foreign graph proof only\n',author:identity,committer:identity};
  const raw=rawCommit(payload,true,payload.message),sha=crypto.createHash('sha1').update(Buffer.from(`commit ${raw.length}\0`)).update(raw).digest('hex');
  const exists=()=>cp.spawnSync('git',['cat-file','-e',sha],{cwd:__dirname,stdio:'ignore'}).status===0;
  assert.equal(exists(),false);
  const actual={sha,tree:{sha:payload.tree},parents:payload.parents.map(sha=>({sha})),message:payload.message,author:identity,committer:identity,verification:{signature:null}};
  assert.equal(materializeCommit(actual,payload),sha);
  assert.equal(exists(),false);
});
