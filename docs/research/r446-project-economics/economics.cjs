(function (root) {
  'use strict';
  const cents = typeof module !== 'undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs').cents : root.RevenueTco.cents;
  function inspect(input) {
    if (!input) throw new Error('Project forecast input required');
    const values={};
    for (const f of ['budget','actual','remaining','revenue']) values[f]=cents(input[f],f);
    if (values.budget===0) throw new Error('budget: positive approved baseline required');
    if (!/^\d+$/.test(String(input.minMarginBps)) || Number(input.minMarginBps)>10000) {
      throw new Error('minMarginBps: whole policy value 0–10000 required');
    }
    for (const f of ['baselineEvidence','scopeEvidence']) {
      if (!['pass','unknown','fail'].includes(input[f])) throw new Error(`${f}: evidence state required`);
    }
    const eacCents=values.actual+values.remaining;
    const projectedMarginCents=values.revenue-eacCents;
    const projectedMarginBps=values.revenue===0?null:Math.round(projectedMarginCents*10000/values.revenue);
    let state='project-manager-review-required';
    if ([input.baselineEvidence,input.scopeEvidence].includes('fail')) state='forecast-review-blocked';
    else if ([input.baselineEvidence,input.scopeEvidence].includes('unknown')) state='evidence-incomplete';
    else if (values.revenue===0) state='revenue-review-required';
    else if (eacCents>values.budget || projectedMarginCents*10000<values.revenue*Number(input.minMarginBps)) {
      state='sponsor-review-required';
    }
    return {eacCents,budgetVarianceCents:eacCents-values.budget,projectedMarginCents,projectedMarginBps,state};
  }
  const api={inspect};
  if (typeof module !== 'undefined' && module.exports) module.exports=api;
  else root.ProjectEconomics=api;
})(globalThis);
