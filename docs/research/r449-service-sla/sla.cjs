(function(root) {
  'use strict';
  const number=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs').number : root.RevenueTco.number;
  function inspect(input) {
    if(!input)throw new Error('SLA review input required');
    const wallMinutes=number(input.wallMinutes,'wallMinutes',1000000,true);
    const eligibleMinutes=number(input.eligibleMinutes,'eligibleMinutes',1000000,true);
    const targetMinutes=number(input.targetMinutes,'targetMinutes',1000000,true);
    if(targetMinutes===0)throw new Error('targetMinutes: positive reviewed budget required');
    if(eligibleMinutes>wallMinutes)throw new Error('eligibleMinutes: cannot exceed same-window wall minutes');
    for(const f of ['calendarEvidence','kpiEvidence']) {
      if(!['pass','unknown','fail'].includes(input[f]))throw new Error(`${f}: evidence state required`);
    }
    let state=eligibleMinutes>=targetMinutes?'reported-budget-owner-review':'reported-budget-remaining';
    if([input.calendarEvidence,input.kpiEvidence].includes('fail'))state='evidence-review-blocked';
    else if([input.calendarEvidence,input.kpiEvidence].includes('unknown'))state='evidence-incomplete';
    return {
      wallEligibleGapMinutes:wallMinutes-eligibleMinutes,
      remainingBudgetMinutes:Math.max(0,targetMinutes-eligibleMinutes),
      budgetVarianceMinutes:eligibleMinutes-targetMinutes,state
    };
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.ServiceSla=api;
})(globalThis);
