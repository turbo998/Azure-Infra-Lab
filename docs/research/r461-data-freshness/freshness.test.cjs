'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{inspect}=require('./freshness.cjs'),{cases}=require('./fixtures.json');
test('source freshness and pipeline catch-up are independent at exact boundaries',()=>{for(const c of cases)assert.deepEqual(inspect(c.input),c.expected,c.id);assert.equal(inspect({...cases[0].input,asOf:'2026-12-06T16:30:01Z'}).sourceWithinBudget,false);assert.equal(inspect({...cases[0].input,reportWatermark:'2026-12-06T16:19:59Z'}).pipelineWithinBudget,false);});
test('timestamps reject missing, local offsets, impossible dates and incoherent domains',()=>{
  for(const field of ['asOf','sourceWatermark','reportWatermark'])for(const value of ['',null,undefined,'2026-02-30T00:00:00Z','2026-12-06T16:30:00+00:00','2026-12-06','1899-12-06T16:30:00Z'])assert.throws(()=>inspect({...cases[0].input,[field]:value}));
  assert.throws(()=>inspect({...cases[0].input,sourceWatermark:'2026-12-06T16:30:01Z'}));
  assert.throws(()=>inspect({...cases[0].input,reportWatermark:'2026-12-06T16:25:01Z'}));
});
test('budgets and evidence remain mandatory despite zero costs or zero lag',()=>{
  for(const field of ['sourceBudgetMinutes','pipelineBudgetMinutes'])for(const value of ['',null,undefined,-1,0.5,1e9+1])assert.throws(()=>inspect({...cases[0].input,[field]:value}));
  for(const field of ['watermarkEvidence','releaseEvidence'])assert.throws(()=>inspect({...cases[0].input,[field]:'approved'}));
  assert.equal(inspect({...cases[3].input,watermarkEvidence:'unknown',releaseEvidence:'fail'}).state,'evidence-review-blocked');
});
test('shifting all timestamps preserves ages and valid leap-day arithmetic',()=>{
  assert.deepEqual(inspect({...cases[0].input,asOf:'2026-12-07T16:30:00Z',sourceWatermark:'2026-12-07T16:25:00Z',reportWatermark:'2026-12-07T16:20:00Z'}),cases[0].expected);
  const r=inspect({...cases[0].input,asOf:'2024-03-01T00:00:00Z',sourceWatermark:'2024-02-29T23:55:00Z',reportWatermark:'2024-02-29T23:50:00Z'});assert.equal(r.reportAgeSeconds,600);
});
