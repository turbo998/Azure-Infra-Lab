(function(root) {
  'use strict';
  const helpers=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs') : root.RevenueTco;
  function inspect(input) {
    if(!input)throw new Error('Retail discount input required');
    const base=helpers.cents(input.baseAmount,'baseAmount');
    const a=helpers.number(input.discountAPct,'discountAPct',100,true),b=helpers.number(input.discountBPct,'discountBPct',100,true);
    if(!['sequential','original-base','single-best'].includes(input.mode))throw new Error('mode: explicit local scenario required');
    for(const f of ['ruleEvidence','contextEvidence']) {
      if(!['pass','unknown','fail'].includes(input[f]))throw new Error(`${f}: evidence state required`);
    }
    if(input.mode==='original-base' && a+b>100)throw new Error('original-base: combined percentage cannot exceed 100');
    const afterA=Math.floor((base*(100-a)+50)/100),afterB=Math.floor((base*(100-b)+50)/100);
    let priceCents;
    if(input.mode==='sequential')priceCents=Math.floor((afterA*(100-b)+50)/100);
    else if(input.mode==='original-base')priceCents=Math.floor((base*(100-a-b)+50)/100);
    else priceCents=Math.min(afterA,afterB);
    let state='price-scenario-owner-review';
    if([input.ruleEvidence,input.contextEvidence].includes('fail'))state='evidence-review-blocked';
    else if([input.ruleEvidence,input.contextEvidence].includes('unknown'))state='evidence-incomplete';
    return {priceCents,discountCents:base-priceCents,state};
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.RetailDiscount=api;
})(globalThis);
