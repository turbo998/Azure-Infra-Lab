(function(root) {
  'use strict';
  const number=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs').number : root.RevenueTco.number;
  function inspect(input) {
    if(!input)throw new Error('Records review input required');
    const ageDays=number(input.ageDays,'ageDays',1000000,true);
    const policyDays=number(input.policyDays,'policyDays',1000000,true);
    if(policyDays===0)throw new Error('policyDays: positive reviewed technical duration required');
    if(!['clear','active','unknown'].includes(input.hold))throw new Error('hold: explicit hold state required');
    for(const f of ['policyEvidence','copiesEvidence']) {
      if(!['pass','unknown','fail'].includes(input[f]))throw new Error(`${f}: evidence state required`);
    }
    let state='records-owner-disposal-review-required';
    if(input.hold==='active')state='hold-active-blocked';
    else if([input.policyEvidence,input.copiesEvidence].includes('fail'))state='disposal-review-blocked';
    else if(input.hold==='unknown' || [input.policyEvidence,input.copiesEvidence].includes('unknown'))state='evidence-incomplete';
    else if(ageDays<policyDays)state='retention-not-elapsed';
    return {remainingDays:Math.max(0,policyDays-ageDays),state};
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.RecordsRetention=api;
})(globalThis);
