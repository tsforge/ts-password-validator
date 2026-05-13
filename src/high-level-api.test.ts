import { describe, expect, it } from 'vitest';

import { CharacterSet } from './character-set';
import { PASSWORD_STRENGTH } from './constants';
import { createPasswordValidator } from './factory';
import { classifyStrength } from './strength';
import { getEntropyDetails, validatePassword } from './validate';

describe('classifyStrength', () => {
  it.each([
    [0, PASSWORD_STRENGTH.veryWeak],
    [10, PASSWORD_STRENGTH.veryWeak],
    [34.99, PASSWORD_STRENGTH.veryWeak],
    [35, PASSWORD_STRENGTH.weak],
    [49.99, PASSWORD_STRENGTH.weak],
    [50, PASSWORD_STRENGTH.fair],
    [69.99, PASSWORD_STRENGTH.fair],
    [70, PASSWORD_STRENGTH.strong],
    [99.99, PASSWORD_STRENGTH.strong],
    [100, PASSWORD_STRENGTH.veryStrong],
    [200, PASSWORD_STRENGTH.veryStrong],
  ])('maps entropy %f to %s', (entropy, expected) => {
    expect(classifyStrength(entropy)).toBe(expected);
  });

  it('accepts custom thresholds', () => {
    const thresholds = [
      { entropy: 10, strength: PASSWORD_STRENGTH.strong },
      { entropy: 0, strength: PASSWORD_STRENGTH.weak },
    ];
    expect(classifyStrength(15, thresholds)).toBe(PASSWORD_STRENGTH.strong);
    expect(classifyStrength(5, thresholds)).toBe(PASSWORD_STRENGTH.weak);
  });

  it('exposes the strength values as a const object for safe comparison', () => {
    expect(classifyStrength(42)).toBe(PASSWORD_STRENGTH.weak);
    expect(PASSWORD_STRENGTH.veryStrong).toBe('very-strong');
  });
});

describe('getEntropyDetails', () => {
  it('returns a full breakdown for a normal password', () => {
    const details = getEntropyDetails('Ololo_123!');
    expect(details.entropy).toBeGreaterThan(0);
    expect(details.base).toBeGreaterThan(0);
    expect(details.length).toBe(10);
    expect(details.effectiveLength).toBeGreaterThan(0);
  });

  it('returns zero entropy for empty string', () => {
    expect(getEntropyDetails('')).toEqual({
      entropy: 0,
      base: 0,
      length: 0,
      effectiveLength: 0,
    });
  });

  it('marks effective length below raw length when patterns collapse', () => {
    const details = getEntropyDetails('aaaa1234');
    expect(details.length).toBe(8);
    expect(details.effectiveLength).toBeLessThan(details.length);
  });

  it('counts unicode by code points, not UTF-16 units', () => {
    const details = getEntropyDetails('a🔒b');
    expect(details.length).toBe(3);
  });
});

describe('validatePassword', () => {
  it('returns a rich result for a strong password', () => {
    const result = validatePassword('xK#9!mLp_2');
    expect(result.valid).toBe(true);
    expect(result.entropy).toBeGreaterThanOrEqual(50);
    expect(result.minEntropy).toBe(50);
    expect([
      PASSWORD_STRENGTH.fair,
      PASSWORD_STRENGTH.strong,
      PASSWORD_STRENGTH.veryStrong,
    ]).toContain(result.strength);
    expect(result.message).toContain('meets');
  });

  it('returns a rich result for a weak password', () => {
    const result = validatePassword('abc');
    expect(result.valid).toBe(false);
    expect(result.strength).toBe(PASSWORD_STRENGTH.veryWeak);
    expect(result.message).toContain('below');
  });

  it('honours a custom minEntropy', () => {
    const lenient = validatePassword('abc123', { minEntropy: 5 });
    expect(lenient.valid).toBe(true);
    expect(lenient.minEntropy).toBe(5);

    const strict = validatePassword('Ololo_123!', { minEntropy: 200 });
    expect(strict.valid).toBe(false);
    expect(strict.minEntropy).toBe(200);
  });

  it('accepts custom character sets', () => {
    const cyrillic = new CharacterSet('абвгдеёжзийклмнопрстуфхцчшщъыьэюя');
    const result = validatePassword('абвгдё', {
      characterSets: [cyrillic],
      minEntropy: 5,
    });
    expect(result.base).toBe(33);
  });

  it('accepts custom strength thresholds', () => {
    const result = validatePassword('Ololo_123!', {
      strengthThresholds: [
        { entropy: 1, strength: PASSWORD_STRENGTH.veryStrong },
        { entropy: 0, strength: PASSWORD_STRENGTH.veryWeak },
      ],
    });
    expect(result.strength).toBe(PASSWORD_STRENGTH.veryStrong);
  });
});

describe('createPasswordValidator', () => {
  it('builds a validator equivalent to defaults when called without options', () => {
    const validator = createPasswordValidator();
    expect(validator.validate('Ololo_123!')).toBe(true);
    expect(validator.validate('qwerty')).toBe(false);
  });

  it('respects sequences override (rebuilds the collapser pipeline)', () => {
    const validator = createPasswordValidator({
      minEntropy: 0,
      sequences: ['abcdefghij'],
    });
    const result = validator.check('abcdef');
    expect(result.effectiveLength).toBe(2);
  });

  it('exposes details and check on the validator', () => {
    const validator = createPasswordValidator({ minEntropy: 70 });
    const check = validator.check('Ololo_123!');
    expect(check.valid).toBe(false);
    expect(check.minEntropy).toBe(70);
    expect(check.entropy).toBe(validator.getEntropy('Ololo_123!'));
    expect(validator.details('Ololo_123!').length).toBe(10);
  });
});
