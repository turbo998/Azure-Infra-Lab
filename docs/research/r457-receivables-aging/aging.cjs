(function(root) {
  'use strict';
  const helpers=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs') : root.RevenueTco;
  function day(value,name) {
    if(typeof value!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))throw new Error(`${name}: YYYY-MM-DD business date required`);
    const [year,month,date]=value.split('-').map(Number);
    if(year<1900)throw new Error(`${name}: year must be 1900 or later`);
    const stamp=Date.UTC(year,month-1,date);
    if(new Date(stamp).toISOString().slice(0,10)!==value)throw new Error(`${name}: valid calendar date required`);
    return stamp/86400000;
  }
  function inspect(input) {
    if(!input)throw new Error('Receivables aging input required');
    const posting=day(input.postingDate,'postingDate'),due=day(input.dueDate,'dueDate');
    const cutoff=day(input.balanceAsOf,'balanceAsOf'),aging=day(input.agingAsOf,'agingAsOf');
    const open=helpers.cents(input.openAmount,'openAmount');
    for(const field of ['balanceEvidence','releaseEvidence']) {
      if(!['pass','unknown','fail'].includes(input[field]))throw new Error(`${field}: evidence state required`);
    }
    if(!['clear','unknown','detected'].includes(input.dispute))throw new Error('dispute: explicit state required');
    const daysPastDue=aging-due,inBalanceCutoff=posting<=cutoff;
    const bucket=daysPastDue<=0?'current':daysPastDue<=30?'1-30':daysPastDue<=60?'31-60':daysPastDue<=90?'61-90':'91+';
    const eligibleOpenCents=inBalanceCutoff?open:0;
    let state=!inBalanceCutoff?'outside-cutoff-review':open===0?'zero-balance-review':daysPastDue<=0?'current-balance-review':'past-due-owner-review';
    if([input.balanceEvidence,input.releaseEvidence].includes('fail') || input.dispute==='detected')state='evidence-review-blocked';
    else if([input.balanceEvidence,input.releaseEvidence].includes('unknown') || input.dispute==='unknown')state='evidence-incomplete';
    return {daysPastDue,bucket,inBalanceCutoff,eligibleOpenCents,state};
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.ReceivablesAging=api;
})(globalThis);
