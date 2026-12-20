import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCourseFee, formatTZS, BASE_MONTHLY_FEE, DEFAULT_ACADEMY_PACKAGES } from './pricing.ts';

test('calculateCourseFee correctly computes 1 month price', () => {
  assert.equal(calculateCourseFee(1), 40000);
});

test('calculateCourseFee correctly computes 3 month price', () => {
  assert.equal(calculateCourseFee(3), 120000);
});

test('calculateCourseFee correctly computes 6 month price', () => {
  assert.equal(calculateCourseFee(6), 240000);
});

test('calculateCourseFee handles zero or negative duration safely', () => {
  assert.equal(calculateCourseFee(0), 0);
  assert.equal(calculateCourseFee(-1), 0);
});

test('formatTZS formats currency numbers properly', () => {
  assert.equal(formatTZS(40000), 'TZS 40,000');
  assert.equal(formatTZS(120000), 'TZS 120,000');
  assert.equal(formatTZS(240000), 'TZS 240,000');
});

test('DEFAULT_ACADEMY_PACKAGES conform to specified price points', () => {
  const p1 = DEFAULT_ACADEMY_PACKAGES.find(p => p.id === 'pkg-1-month');
  const p3 = DEFAULT_ACADEMY_PACKAGES.find(p => p.id === 'pkg-3-month');
  const p6 = DEFAULT_ACADEMY_PACKAGES.find(p => p.id === 'pkg-6-month');

  assert.ok(p1 && p1.totalFee === 40000);
  assert.ok(p3 && p3.totalFee === 120000);
  assert.ok(p6 && p6.totalFee === 240000);
});
