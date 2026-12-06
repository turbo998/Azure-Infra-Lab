(function(root) {
  'use strict';
  const helpers=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs') : root.RevenueTco;
  function inspect(input) {
    if(!input)throw new Error('Approval cohort input required');
    const requested=helpers.number(input.requested,'requested',1e9,true);
    const decided=helpers.number(input.decided,'decided',1e9,true);
    const timely=helpers.number(input.timely,'timely',1e9,true);
    if(decided>requested || timely>decided)throw new Error('Require timely <= decided <= requested in the same eligible request cohort');
    for(const field of ['cohortEvidence','releaseEvidence']) {
      if(!['pass','unknown','fail'].includes(input[field]))throw new Error(`${field}: evidence state required`);
    }
    let state=requested===0?'empty-cohort-owner-review':'cohort-owner-review';
    if([input.cohortEvidence,input.releaseEvidence].includes('fail'))state='evidence-review-blocked';
    else if([input.cohortEvidence,input.releaseEvidence].includes('unknown'))state='evidence-incomplete';
    return {
      pending:requested-decided,
      completionPct:requested===0?null:decided/requested*100,
      timelyAmongDecidedPct:decided===0?null:timely/decided*100,
      timelyAmongRequestedPct:requested===0?null:timely/requested*100,
      state
    };
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.ApprovalCohorts=api;
})(globalThis);
