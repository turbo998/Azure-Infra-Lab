(function(root) {
  'use strict';
  const number=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs').number : root.RevenueTco.number;
  function inspect(input) {
    if(!input)throw new Error('Reporting continuity input required');
    const values={};
    for(const f of ['gapSeconds','recoverySeconds','rpoSeconds','rtoSeconds']) {
      values[f]=number(input[f],f,31536000,true);
    }
    if(values.rtoSeconds===0)throw new Error('rtoSeconds: positive exercise budget required');
    for(const f of ['dataEvidence','servingEvidence']) {
      if(!['pass','unknown','fail'].includes(input[f]))throw new Error(`${f}: evidence state required`);
    }
    const rpoHeadroomSeconds=values.rpoSeconds-values.gapSeconds;
    const rtoHeadroomSeconds=values.rtoSeconds-values.recoverySeconds;
    const withinReportedTargets=rpoHeadroomSeconds>=0 && rtoHeadroomSeconds>=0;
    let state=withinReportedTargets?'within-targets-owner-review':'target-miss-owner-review';
    if([input.dataEvidence,input.servingEvidence].includes('fail'))state='evidence-review-blocked';
    else if([input.dataEvidence,input.servingEvidence].includes('unknown'))state='evidence-incomplete';
    return {rpoHeadroomSeconds,rtoHeadroomSeconds,withinReportedTargets,state};
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.ReportingContinuity=api;
})(globalThis);
