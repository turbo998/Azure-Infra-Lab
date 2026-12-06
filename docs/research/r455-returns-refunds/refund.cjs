(function(root) {
  'use strict';
  const cents=typeof module!=='undefined' && module.exports ?
    require('../r440-revenue-close/calculator.cjs').cents : root.RevenueTco.cents;
  function inspect(input) {
    if(!input)throw new Error('Return/refund review input required');
    const paid=cents(input.paidAmount,'paidAmount'),used=cents(input.usedAmount,'usedAmount'),request=cents(input.requestAmount,'requestAmount');
    if(used>paid)throw new Error('usedAmount: consumed/reserved refunds exceed the declared paid cap');
    if(!['ordinary-physical','credit-only'].includes(input.category))throw new Error('category: supported reviewed return category required');
    for(const f of ['fundsEvidence','policyEvidence','receiptEvidence']) {
      if(!['pass','unknown','fail'].includes(input[f]))throw new Error(`${f}: evidence state required`);
    }
    const remainingCents=paid-used,afterRequestCents=remainingCents-request;
    const physicalReceiptRequired=input.category==='ordinary-physical';
    let state=afterRequestCents<0?'paid-cap-miss-review':'refund-owner-review';
    if([input.fundsEvidence,input.policyEvidence,input.receiptEvidence].includes('fail'))state='evidence-review-blocked';
    else if([input.fundsEvidence,input.policyEvidence].includes('unknown') || physicalReceiptRequired && input.receiptEvidence==='unknown')state='evidence-incomplete';
    return {remainingCents,afterRequestCents,physicalReceiptRequired,state};
  }
  const api={inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.ReturnRefund=api;
})(globalThis);
