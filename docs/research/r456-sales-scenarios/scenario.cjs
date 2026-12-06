(function(root) {
  'use strict';
  const helpers=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs') : root.RevenueTco;
  function inspect(input) {
    if(!input)throw new Error('Sales scenario input required');
    const won=helpers.cents(input.wonAmount,'wonAmount'),open=helpers.cents(input.openAmount,'openAmount'),target=helpers.cents(input.targetAmount,'targetAmount');
    const weightPct=helpers.number(input.weightPct,'weightPct',100,true);
    for(const f of ['scopeEvidence','currencyPeriodEvidence']) {
      if(!['pass','unknown','fail'].includes(input[f]))throw new Error(`${f}: evidence state required`);
    }
    const weightedOpenCents=Math.floor((open*weightPct+50)/100);
    const scenarioCents=won+weightedOpenCents,targetGapCents=target-scenarioCents;
    let state=targetGapCents>0?'below-target-scenario-review':'scenario-owner-review';
    if([input.scopeEvidence,input.currencyPeriodEvidence].includes('fail'))state='evidence-review-blocked';
    else if([input.scopeEvidence,input.currencyPeriodEvidence].includes('unknown'))state='evidence-incomplete';
    return {weightedOpenCents,scenarioCents,targetGapCents,state};
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.SalesScenario=api;
})(globalThis);
