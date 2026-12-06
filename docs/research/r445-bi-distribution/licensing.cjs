'use strict';
const BiDistribution = (() => {
  function count(value, name, minimum = 0) {
    if (value === '' || value === null || value === undefined ||
        !/^\d+$/.test(String(value)) || Number(value) < minimum || Number(value) > 1000000) {
      throw new Error(`${name}: whole count ${minimum}–1000000 required`);
    }
    return Number(value);
  }
  function inspect(input) {
    if (!input || !['fabric-small', 'fabric-large', 'ppu-only'].includes(input.mode)) {
      throw new Error('mode: supported workspace/capacity scenario required');
    }
    const authors = count(input.authors, 'authors', 1);
    const readers = count(input.readers, 'readers');
    for (const f of ['viewerRole', 'accessEvidence']) {
      if (!['pass', 'unknown', 'fail'].includes(input[f])) throw new Error(`${f}: evidence state required`);
    }
    if (!['yes', 'no'].includes(input.nonBi)) throw new Error('nonBi: yes/no required');
    const ppu = input.mode === 'ppu-only';
    const large = input.mode === 'fabric-large';
    const roleUnresolved = large && readers > 0 && input.viewerRole !== 'pass';
    const readersPaid = roleUnresolved ? null : large ? 0 : readers;
    const readersFree = roleUnresolved ? null : large ? readers : 0;
    let state = 'quote-and-access-review-required';
    if (input.accessEvidence === 'fail') state = 'access-review-blocked';
    else if (ppu && input.nonBi === 'yes') state = 'fabric-capacity-required';
    else if (roleUnresolved) state = 'viewer-role-review-required';
    else if (input.accessEvidence === 'unknown') state = 'access-evidence-incomplete';
    return {
      state, authorsPaid: authors, readersPaid, readersFree,
      requiredLicense: ppu ? 'PPU' : 'Pro-or-PPU',
      fabricCapacityProvided: !ppu
    };
  }
  return { inspect };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = BiDistribution;
