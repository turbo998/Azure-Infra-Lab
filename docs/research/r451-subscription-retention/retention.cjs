(function(root) {
  'use strict';
  const cents=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs').cents : root.RevenueTco.cents;
  function inspect(input) {
    if(!input)throw new Error('Subscription cohort input required');
    const values={};
    for(const f of ['starting','expansion','contraction','churn','newCustomer'])values[f]=cents(input[f],f);
    const {starting,expansion,contraction,churn,newCustomer}=values;
    if(contraction+churn>starting)throw new Error('Starting-cohort attributed losses cannot exceed the starting revenue base');
    for(const f of ['cohortEvidence','currencyPeriodEvidence']) {
      if(!['pass','unknown','fail'].includes(input[f]))throw new Error(`${f}: evidence state required`);
    }
    const grossRetainedCents=starting-contraction-churn,endCohortCents=grossRetainedCents+expansion;
    let state=starting===0?'no-recurring-revenue-baseline':'revenue-owner-cohort-review';
    if([input.cohortEvidence,input.currencyPeriodEvidence].includes('fail'))state='evidence-review-blocked';
    else if([input.cohortEvidence,input.currencyPeriodEvidence].includes('unknown'))state='evidence-incomplete';
    return {
      grossRetainedCents,endCohortCents,newRevenueExcludedCents:newCustomer,
      grrPct:starting===0?null:grossRetainedCents*100/starting,
      nrrPct:starting===0?null:endCohortCents*100/starting,state
    };
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.SubscriptionRetention=api;
})(globalThis);
