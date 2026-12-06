(function(root) {
  'use strict';
  const number=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs').number : root.RevenueTco.number;
  function inspect(input) {
    if(!input)throw new Error('Supplier cohort input required');
    const counts={};
    for(const f of ['eligibleLines','onTimeLines','inFullLines','bothLines'])counts[f]=number(input[f],f,1000000,true);
    const {eligibleLines:n,onTimeLines:ot,inFullLines:inf,bothLines:both}=counts;
    if(ot>n || inf>n)throw new Error('Marginal counts cannot exceed the same eligible line population');
    const lower=Math.max(0,ot+inf-n),upper=Math.min(ot,inf);
    if(both<lower || both>upper)throw new Error('bothLines: inconsistent same-population intersection');
    for(const f of ['promiseEvidence','populationEvidence']) {
      if(!['pass','unknown','fail'].includes(input[f]))throw new Error(`${f}: evidence state required`);
    }
    let state=n===0?'no-eligible-line-population':'supplier-owner-cohort-review';
    if([input.promiseEvidence,input.populationEvidence].includes('fail'))state='evidence-review-blocked';
    else if([input.promiseEvidence,input.populationEvidence].includes('unknown'))state='evidence-incomplete';
    const pct=count=>n===0?null:count*100/n;
    return {onTimePct:pct(ot),inFullPct:pct(inf),jointOtifPct:pct(both),jointLowerPct:pct(lower),jointUpperPct:pct(upper),state};
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.SupplierDelivery=api;
})(globalThis);
