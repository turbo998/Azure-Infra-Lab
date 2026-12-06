(function(root) {
  'use strict';
  const fields=['onHand','committed','safety','order','ageSeconds','maxAgeSeconds'];
  function inspect(input) {
    const n={};
    for(const f of fields) {
      const value=input[f];
      if(value===undefined || value===null || (typeof value==='string' && value.trim()===''))throw new Error(`${f}: required`);
      if(typeof value!=='number' && typeof value!=='string')throw new Error(`${f}: numeric input required`);
      n[f]=Number(value);
      if(!Number.isSafeInteger(n[f]) || n[f]<0 || n[f]>1e9)throw new Error(`${f}: nonnegative whole number required`);
    }
    if(n.order<1 || n.maxAgeSeconds<1)throw new Error('Order and freshness policy must be positive');
    const net=n.onHand-n.committed-n.safety;
    const indicative=Math.max(0,net);
    const state=n.ageSeconds>n.maxAgeSeconds?'stale-refresh-required':n.order>indicative?'insufficient-review-required':'reservation-api-check-required';
    return {net,indicative,deficit:Math.max(0,-net),state};
  }
  const api={fields,inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.InventorySnapshot=api;
})(globalThis);
