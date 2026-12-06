(function(root) {
  'use strict';
  const number=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs').number : root.RevenueTco.number;
  function inspect(input) {
    if(!input)throw new Error('Experiment input required');
    const aAssigned=number(input.aAssigned,'aAssigned',1000000,true);
    const bAssigned=number(input.bAssigned,'bAssigned',1000000,true);
    if(aAssigned===0 || bAssigned===0)throw new Error('Both assigned cohorts must be positive');
    const aConverted=number(input.aConverted,'aConverted',aAssigned,true);
    const bConverted=number(input.bConverted,'bConverted',bAssigned,true);
    for(const f of ['assignmentEvidence','windowEvidence','consentEvidence']) {
      if(!['pass','unknown','fail'].includes(input[f]))throw new Error(`${f}: evidence state required`);
    }
    let state='experiment-owner-review-required';
    if(input.consentEvidence==='fail')state='activation-review-blocked';
    else if(input.assignmentEvidence==='fail' || input.windowEvidence==='fail')state='inference-review-blocked';
    else if([input.assignmentEvidence,input.windowEvidence,input.consentEvidence].includes('unknown'))state='evidence-incomplete';
    return {
      rateAPct:aConverted*100/aAssigned,
      rateBPct:bConverted*100/bAssigned,
      observedDifferencePp:(bConverted*aAssigned-aConverted*bAssigned)*100/(aAssigned*bAssigned),
      state
    };
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.CampaignExperiment=api;
})(globalThis);
