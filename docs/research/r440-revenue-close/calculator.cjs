(function (root) {
  'use strict';
  const fields = ['compute', 'storage', 'ingestion', 'networking', 'bi', 'ai', 'operations'];
  function number(value, name, max, integer = false) {
    if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) {
      throw new Error(`${name}: required; unknown is not zero`);
    }
    if (typeof value !== 'number' && typeof value !== 'string') {
      throw new Error(`${name}: enter a number`);
    }
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0 || n > max || (integer && !Number.isInteger(n))) {
      throw new Error(`${name}: invalid range or precision`);
    }
    return n;
  }
  function cents(value, name) {
    number(value, name, 1e9);
    const match = /^(?:([0-9]+)(?:\.([0-9]{0,2}))?|\.([0-9]{1,2}))$/.exec(String(value).trim());
    if (!match) {
      throw new Error(`${name}: at most two decimal places; use plain decimal notation`);
    }
    const whole = match[1] || '0';
    const fraction = match[2] || match[3] || '';
    return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  }
  function calculate(input) {
    const horizon = number(input.horizon, 'horizon', 120, true);
    if (horizon < 1) throw new Error('horizon: minimum one month');
    const dual = number(input.dual, 'dual', horizon, true);
    const migrationCents = cents(input.migration, 'migration');
    const recurringCents = fields.reduce((sum, field) => sum + cents(input[field], field), 0);
    const horizonCents = recurringCents * (horizon + dual) + migrationCents;
    return { recurringCents, horizonCents, effectiveMonthlyCents: horizonCents / horizon };
  }
  const api = { fields, calculate, cents, number };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RevenueTco = api;
})(globalThis);
