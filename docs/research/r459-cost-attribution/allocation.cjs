(function(root) {
  'use strict';
  const helpers=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs') : root.RevenueTco;
  function inspect(input) {
    if(!input)throw new Error('Cost allocation input required');
    const billed=helpers.cents(input.billedAmount,'billedAmount');
    const total=helpers.number(input.totalUnits,'totalUnits',1e9,true);
    const a=helpers.number(input.workloadAUnits,'workloadAUnits',1e9,true),b=helpers.number(input.workloadBUnits,'workloadBUnits',1e9,true);
    if(a+b>total)throw new Error('workload units cannot exceed the declared total');
    for(const f of ['invoiceEvidence','coverageEvidence']) {
      if(!['pass','unknown','fail'].includes(input[f]))throw new Error(`${f}: evidence state required`);
    }
    const allocate=units=>total===0?0:Number(BigInt(billed)*BigInt(units)/BigInt(total));
    const aCents=allocate(a),bCents=allocate(b),residualCents=billed-aCents-bCents;
    let state=total===0?'no-usage-owner-review':'allocation-owner-review';
    if([input.invoiceEvidence,input.coverageEvidence].includes('fail'))state='evidence-review-blocked';
    else if([input.invoiceEvidence,input.coverageEvidence].includes('unknown'))state='evidence-incomplete';
    return {aCents,bCents,residualCents,unassignedUnits:total-a-b,coveragePct:total===0?null:(a+b)/total*100,state};
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.CostAllocation=api;
})(globalThis);
