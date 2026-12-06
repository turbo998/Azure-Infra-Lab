'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {inspect}=require('./approval.cjs'),{cases}=require('./fixtures.json');
test('request-cohort fixtures preserve pending and denominator meaning',()=>{
  for(const c of cases)assert.deepEqual(inspect(c.input),c.expected,c.id);
  assert.equal(inspect(cases[1].input).completionPct,60);
});
test('reject missing, fractional, incoherent and out-of-range counts',()=>{
  const base=cases[0].input;
  for(const field of ['requested','decided','timely']) {
    for(const value of ['',null,undefined,-1,0.5,1e9+1,NaN,Infinity])assert.throws(()=>inspect({...base,[field]:value}));
  }
  assert.throws(()=>inspect({...base,decided:11}));
  assert.throws(()=>inspect({...base,timely:7}));
  assert.throws(()=>inspect({...base,requested:0,decided:0,timely:1}));
  assert.throws(()=>inspect(null));
});
test('evidence states are mandatory and failures dominate unknown and zero',()=>{
  for(const field of ['cohortEvidence','releaseEvidence']) {
    assert.throws(()=>inspect({...cases[0].input,[field]:undefined}));
    assert.throws(()=>inspect({...cases[0].input,[field]:'approved'}));
    assert.equal(inspect({...cases[3].input,[field]:'unknown'}).state,'evidence-incomplete');
  }
  assert.equal(inspect({...cases[0].input,cohortEvidence:'unknown',releaseEvidence:'fail'}).state,'evidence-review-blocked');
});
test('scaling counts preserves rates while pending scales and explicit no-decisions stays null',()=>{
  const original=inspect(cases[0].input);
  assert.deepEqual(inspect({...cases[0].input,requested:1000000000,decided:600000000,timely:500000000}),{...original,pending:400000000});
  assert.equal(inspect(cases[2].input).timelyAmongDecidedPct,null);
  assert.equal(inspect({...cases[0].input,requested:'10',decided:'6',timely:'5'}).completionPct,60);
});
