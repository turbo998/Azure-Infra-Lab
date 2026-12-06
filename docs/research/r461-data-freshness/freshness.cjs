(function(root) {
  'use strict';
  const helpers=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs') : root.RevenueTco;
  function timestamp(value,name) {
    if(typeof value!=='string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value))throw new Error(`${name}: exact UTC whole-second timestamp required`);
    const time=Date.parse(value);
    if(!Number.isFinite(time) || Number(value.slice(0,4))<1900 || new Date(time).toISOString()!==value.replace('Z','.000Z'))throw new Error(`${name}: valid UTC timestamp from year 1900 required`);
    return time;
  }
  function inspect(input) {
    if(!input)throw new Error('Freshness contract required');
    const asOf=timestamp(input.asOf,'asOf'),source=timestamp(input.sourceWatermark,'sourceWatermark'),published=timestamp(input.reportWatermark,'reportWatermark');
    if(source>asOf || published>source)throw new Error('Require reportWatermark <= sourceWatermark <= asOf in the SAME effective-data domain');
    const sourceBudget=helpers.number(input.sourceBudgetMinutes,'sourceBudgetMinutes',1e9,true)*60;
    const pipelineBudget=helpers.number(input.pipelineBudgetMinutes,'pipelineBudgetMinutes',1e9,true)*60;
    for(const field of ['watermarkEvidence','releaseEvidence'])if(!['pass','unknown','fail'].includes(input[field]))throw new Error(`${field}: evidence state required`);
    const sourceAgeSeconds=(asOf-source)/1000,pipelineLagSeconds=(source-published)/1000,reportAgeSeconds=(asOf-published)/1000;
    const sourceWithinBudget=sourceAgeSeconds<=sourceBudget,pipelineWithinBudget=pipelineLagSeconds<=pipelineBudget;
    let state=sourceWithinBudget&&pipelineWithinBudget?'freshness-owner-review':'freshness-owner-review-required';
    if([input.watermarkEvidence,input.releaseEvidence].includes('fail'))state='evidence-review-blocked';
    else if([input.watermarkEvidence,input.releaseEvidence].includes('unknown'))state='evidence-incomplete';
    return {sourceAgeSeconds,pipelineLagSeconds,reportAgeSeconds,sourceWithinBudget,pipelineWithinBudget,state};
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.DataFreshness=api;
})(globalThis);
