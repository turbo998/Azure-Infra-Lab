(function(root) {
  'use strict';
  const fields=['receiptQty','previouslyInvoicedQty','invoiceQty','poUnitCents','invoiceUnitCents','toleranceBps'];
  function inspect(input) {
    const n={};
    for(const field of fields) {
      const value=input[field];
      if(value===undefined || value===null || (typeof value==='string' && value.trim()===''))throw new Error(`${field}: required`);
      if(typeof value!=='number' && typeof value!=='string')throw new Error(`${field}: numeric input required`);
      n[field]=Number(value);
      if(!Number.isSafeInteger(n[field]) || n[field]<0 || n[field]>1e8)throw new Error(`${field}: nonnegative whole number required`);
    }
    if(n.invoiceQty<1 || n.poUnitCents<1 || n.toleranceBps>10000)throw new Error('Positive invoice quantity/PO price and tolerance <=10000 bps required');
    if(!['clear','suspected','unknown'].includes(input.duplicateCheck))throw new Error('duplicateCheck: required valid evidence state');
    const receiptBalance=n.receiptQty-n.previouslyInvoicedQty;
    const unitDifferenceCents=Math.abs(n.invoiceUnitCents-n.poUnitCents);
    const priceWithinPolicy=unitDifferenceCents*10000<=n.poUnitCents*n.toleranceBps;
    const state=input.duplicateCheck==='suspected'?'duplicate-review-required':
      input.duplicateCheck==='unknown'?'duplicate-evidence-required':
      n.invoiceQty>receiptBalance?'receipt-exception-required':
      !priceWithinPolicy?'price-exception-required':'ap-review-required';
    return {receiptBalance,unitDifferenceCents,priceWithinPolicy,state};
  }
  const api={fields,inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.InvoicePrecheck=api;
})(globalThis);
