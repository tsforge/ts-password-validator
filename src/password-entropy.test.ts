import { describe, expect, it } from 'vitest';

import {
  getPasswordEntropy,
  validatePasswordEntropy,
} from './password-entropy';

describe('getPasswordEntropy', () => {
  it('should return 0 for empty string', () => {
    expect(getPasswordEntropy('')).toBe(0);
  });

  it('should calculate entropy with base 26 for lowercase only', () => {
    const entropy = getPasswordEntropy('mfkzlw');
    expect(entropy).toBeCloseTo(6 * Math.log2(26), 2);
  });

  it('should calculate entropy with base 52 for lower + upper', () => {
    const entropy = getPasswordEntropy('mFkZlW');
    expect(entropy).toBeCloseTo(6 * Math.log2(52), 2);
  });

  it('should calculate entropy with base 62 for lower + upper + digits', () => {
    const entropy = getPasswordEntropy('aB3xY9');
    expect(entropy).toBeCloseTo(6 * Math.log2(62), 2);
  });

  it('should calculate entropy with base 94 for all character categories', () => {
    const entropy = getPasswordEntropy('aB3!_#');
    expect(entropy).toBeCloseTo(6 * Math.log2(94), 2);
  });
});

describe('getPasswordEntropy — effective length penalties', () => {
  it('should reduce effective length for 3+ repeating characters', () => {
    const withRepeat = getPasswordEntropy('aaab');
    const withoutRepeat = getPasswordEntropy('aab');
    expect(withRepeat).toBeCloseTo(withoutRepeat, 2);
  });

  it('should reduce effective length for numeric sequences (1234)', () => {
    const withSeq = getPasswordEntropy('a1234');
    const collapsed = getPasswordEntropy('a12');
    expect(withSeq).toBeCloseTo(collapsed, 2);
  });

  it('should reduce effective length for keyboard sequences (qwerty)', () => {
    const withSeq = getPasswordEntropy('Xqwerty');
    const collapsed = getPasswordEntropy('Xqw');
    expect(withSeq).toBeCloseTo(collapsed, 2);
  });

  it('should reduce effective length for alphabet sequences (abcde)', () => {
    const withSeq = getPasswordEntropy('Zabcde');
    const collapsed = getPasswordEntropy('Zab');
    expect(withSeq).toBeCloseTo(collapsed, 2);
  });

  it('should reduce effective length for reversed sequences (9876)', () => {
    const withSeq = getPasswordEntropy('a9876');
    const collapsed = getPasswordEntropy('a98');
    expect(withSeq).toBeCloseTo(collapsed, 2);
  });

  it('should reduce effective length for short alphabet sequence (xyz)', () => {
    const withSeq = getPasswordEntropy('Mxyz');
    const collapsed = getPasswordEntropy('Mxy');
    expect(withSeq).toBeCloseTo(collapsed, 2);
  });

  it('should reduce effective length for multiple sequences in one password (abcxyz)', () => {
    const entropy = getPasswordEntropy('abcxyz');
    expect(entropy).toBeCloseTo(4 * Math.log2(26), 2);
  });
});

describe('validatePasswordEntropy', () => {
  it('should reject passwords with entropy below 50 bits', () => {
    expect(validatePasswordEntropy('abc123')).toBe(false);
    expect(validatePasswordEntropy('password')).toBe(false);
    expect(validatePasswordEntropy('Ololo123')).toBe(false);
    expect(validatePasswordEntropy('aaaaaaaaaa')).toBe(false);
    expect(validatePasswordEntropy('qwerty')).toBe(false);
  });

  it('should accept passwords with entropy above 50 bits', () => {
    expect(validatePasswordEntropy('Ololo_123!')).toBe(true);
    expect(validatePasswordEntropy('xK#9!mLp_2')).toBe(true);
    expect(validatePasswordEntropy('Str0ng!_Pass#')).toBe(true);
  });

  it('should accept long password without special characters', () => {
    expect(validatePasswordEntropy('eB9SeMUU18MK')).toBe(true);
  });

  it('should reject single character', () => {
    expect(validatePasswordEntropy('a')).toBe(false);
  });

  it('should reject only digits', () => {
    expect(validatePasswordEntropy('847291')).toBe(false);
  });

  it('should count unknown characters (e.g. unicode) as extras in base', () => {
    const withUnicode = getPasswordEntropy('mfkzlwЯ');
    const withoutUnicode = getPasswordEntropy('mfkzlw');
    expect(withUnicode).toBeGreaterThan(withoutUnicode);
  });

  it('should not penalize exactly 2 repeating characters', () => {
    const entropy = getPasswordEntropy('aabb');
    expect(entropy).toBeCloseTo(4 * Math.log2(26), 2);
  });

  it('should not penalize 2 consecutive chars from a sequence', () => {
    const entropy = getPasswordEntropy('Mab');
    expect(entropy).toBeCloseTo(3 * Math.log2(52), 2);
  });
});
