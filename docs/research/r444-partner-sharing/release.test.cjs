'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {inspect}=require('./release.cjs'),fixtures=require('./fixtures.json');
test('independent release fixtures preserve cell boundary and broad-scope rejection',()=>{
  for(const c of fixtures.cases)assert.deepEqual(inspect(c.input),c.expected);
});
test('failed or unknown purpose/revocation cannot be replaced by a large cell',()=>{
  for(const field of ['purpose','revocation']) {
    assert.equal(inspect({...fixtures.cases[0].input,population:100000,[field]:'fail'}).state,'release-blocked');
    assert.equal(inspect({...fixtures.cases[0].input,population:100000,[field]:'unknown'}).state,'evidence-incomplete');
  }
  assert.equal(inspect({...fixtures.cases[0].input,recipientScope:'unknown'}).state,'evidence-incomplete');
});
test('missing and invalid population, policy and evidence states are rejected',()=>{
  for(const field of ['population','minimumCell'])for(const value of ['',null,undefined,-1,0.5,Infinity,true])assert.throws(()=>inspect({...fixtures.cases[0].input,[field]:value}));
  assert.throws(()=>inspect({...fixtures.cases[0].input,minimumCell:0}));
  for(const field of ['purpose','recipientScope','revocation'])for(const value of [undefined,null,true,'yes'])assert.throws(()=>inspect({...fixtures.cases[0].input,[field]:value}));
});
test('bilingual assets preserve offline policy and no legal privacy guarantee',()=>{
  const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
  const bytes=fs.readFileSync(path.join(__dirname,'report.json'));
  const digest=crypto.createHash('sha256').update(bytes).digest('hex');
  for(const lang of ['en','zh-CN']) {
    const cards=fs.readFileSync(path.join(__dirname,`cards.${lang}.html`),'utf8');
    assert.equal((cards.match(/class="card"/g)||[]).length,7);
    assert.ok(cards.includes(digest));
    assert.ok(!/<script/i.test(cards));
    assert.equal((fs.readFileSync(path.join(__dirname,`selection-faq.${lang}.md`),'utf8').match(/^## /gm)||[]).length,6);
    assert.ok(fs.readFileSync(path.join(__dirname,`workbench.${lang}.html`),'utf8').includes("connect-src 'none'"));
  }
  assert.equal(JSON.parse(bytes).privacy_guarantee,null);
});
