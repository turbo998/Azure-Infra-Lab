(function(root) {
  'use strict';
  const number=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs').number : root.RevenueTco.number;
  function inspect(input) {
    if(!input)throw new Error('Identity stewardship input required');
    const candidateCount=number(input.candidateCount,'candidateCount',1000000,true);
    for(const f of ['anchorEvidence','scopeEvidence']) {
      if(!['pass','unknown','fail'].includes(input[f]))throw new Error(`${f}: evidence state required`);
    }
    if(!['clear','detected','unknown'].includes(input.fieldConflict))throw new Error('fieldConflict: explicit state required');
    let state=candidateCount===0?'no-candidate-steward-review':candidateCount===1?'single-candidate-steward-review':'multiple-candidates-steward-review';
    if([input.anchorEvidence,input.scopeEvidence].includes('fail'))state='evidence-review-blocked';
    else if(input.fieldConflict==='detected')state='conflicting-fields-review-blocked';
    else if(input.fieldConflict==='unknown' || [input.anchorEvidence,input.scopeEvidence].includes('unknown'))state='evidence-incomplete';
    return {candidateCount,state};
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.CustomerIdentity=api;
})(globalThis);
