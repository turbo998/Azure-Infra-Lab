(function(root) {
  'use strict';
  const fields = ['authorization', 'residency', 'deletion', 'citations'];
  function assess(input) {
    for (const field of fields) {
      if (!['unknown', 'pass', 'fail'].includes(input[field])) throw new Error(`${field}: invalid evidence state`);
    }
    if (fields.some(field => input[field] === 'fail')) return 'blocked';
    if (fields.some(field => input[field] === 'unknown')) return 'evidence-incomplete';
    return 'ready-for-pilot-review';
  }
  const api = { fields, assess };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SupportEvidence = api;
})(globalThis);
