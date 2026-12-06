(function(root) {
  'use strict';
  const fields=['population','minimumCell','purpose','recipientScope','revocation'];
  function inspect(input) {
    const n={};
    for(const field of ['population','minimumCell']) {
      const value=input[field];
      if(value===undefined || value===null || (typeof value==='string' && value.trim()===''))throw new Error(`${field}: required`);
      if(typeof value!=='number' && typeof value!=='string')throw new Error(`${field}: numeric input required`);
      n[field]=Number(value);
      if(!Number.isSafeInteger(n[field]) || n[field]<0 || n[field]>1e9)throw new Error(`${field}: nonnegative whole number required`);
    }
    if(n.minimumCell<1)throw new Error('minimumCell: positive reviewed policy required');
    for(const field of ['purpose','revocation'])if(!['pass','unknown','fail'].includes(input[field]))throw new Error(`${field}: invalid evidence state`);
    if(!['approved','unknown','tenant-wide'].includes(input.recipientScope))throw new Error('recipientScope: invalid scope state');
    const state=input.recipientScope==='tenant-wide'?'scope-redesign-required':
      input.purpose==='fail' || input.revocation==='fail'?'release-blocked':
      input.recipientScope==='unknown' || input.purpose==='unknown' || input.revocation==='unknown'?'evidence-incomplete':
      n.population<n.minimumCell?'suppress-review-required':'release-review-required';
    return {population:n.population,minimumCell:n.minimumCell,state};
  }
  const api={fields,inspect};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.PartnerRelease=api;
})(globalThis);
