import { describe, expect, it } from 'vitest';
import { isAllowed } from './permissions';

describe('authorization policy for READ_ONLY', () => {
  it('allows reading positions', () => {
    expect(isAllowed('READ_ONLY', 'positions', 'read')).toBe(true);
  });
  it('denies writing positions', () => {
    expect(isAllowed('READ_ONLY', 'positions', 'write')).toBe(false);
  });
  it('denies managing positions', () => {
    expect(isAllowed('READ_ONLY', 'positions', 'manage')).toBe(false);
  });
});
describe('authorization policy for ANALYST', () => {
  it('allows reading positions', () => {
    expect(isAllowed('ANALYST', 'positions', 'read')).toBe(true);
  });
  it('allows writing positions', () => {
    expect(isAllowed('ANALYST', 'positions', 'write')).toBe(true);
  });
  it('denies managing positions', () => {
    expect(isAllowed('ANALYST', 'positions', 'manage')).toBe(false);
  });
});
describe('authorization policy for IR_ADMIN', () => {
  it('allows reading positions', () => {
    expect(isAllowed('IR_ADMIN', 'positions', 'read')).toBe(true);
  });
  it('allows writing positions', () => {
    expect(isAllowed('IR_ADMIN', 'positions', 'write')).toBe(true);
  });
  it('allows managing positions', () => {
    expect(isAllowed('IR_ADMIN', 'positions', 'manage')).toBe(true);
  });
});
