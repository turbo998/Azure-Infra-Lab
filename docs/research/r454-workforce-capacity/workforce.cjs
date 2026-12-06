(function(root) {
  'use strict';
  const number=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs').number : root.RevenueTco.number;
  function inspect(input) {
    if(!input)throw new Error('Workforce capacity input required');
    const values={};
    for(const f of ['headcount','occupiedPositions','fundedUnits','staffedUnits']) {
      values[f]=number(input[f],f,1000000000,true);
    }
    if(values.headcount===0 && values.occupiedPositions>0)throw new Error('occupiedPositions: included workers required');
    if(values.occupiedPositions===0 && values.staffedUnits>0)throw new Error('staffedUnits: included occupied positions required');
    for(const f of ['snapshotEvidence','scopeEvidence']) {
      if(!['pass','unknown','fail'].includes(input[f]))throw new Error(`${f}: evidence state required`);
    }
    const gapUnits=values.fundedUnits-values.staffedUnits;
    const staffedPct=values.fundedUnits===0?null:values.staffedUnits*100/values.fundedUnits;
    let state=values.fundedUnits===0?'funding-baseline-review':gapUnits<0?'funding-overrun-review':'workforce-owner-review';
    if([input.snapshotEvidence,input.scopeEvidence].includes('fail'))state='evidence-review-blocked';
    else if([input.snapshotEvidence,input.scopeEvidence].includes('unknown'))state='evidence-incomplete';
    return {headcount:values.headcount,occupiedPositions:values.occupiedPositions,gapUnits,staffedPct,state};
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.WorkforceCapacity=api;
})(globalThis);
