import { describe, expect, it } from 'vitest';

import { BaseCalculator } from './base-calculator';
import { CharacterSet } from './character-set';
import { RepeatCollapser, SequenceCollapser } from './collapsers';
import { DEFAULT_CHARACTER_SETS } from './constants';
import { EffectiveLengthCalculator } from './effective-length-calculator';
import { PasswordEntropyCalculator } from './password-entropy-calculator';
import { PasswordValidator } from './password-validator';

describe('CharacterSet', () => {
  it('exposes chars, size, and contains', () => {
    const set = new CharacterSet('abc');
    expect(set.chars).toBe('abc');
    expect(set.size).toBe(3);
    expect(set.contains('a')).toBe(true);
    expect(set.contains('z')).toBe(false);
  });

  it('size matches character count', () => {
    expect(new CharacterSet('!@$&*').size).toBe(5);
  });
});

describe('BaseCalculator', () => {
  const calc = new BaseCalculator(DEFAULT_CHARACTER_SETS);

  it('sums sizes of used categories', () => {
    expect(calc.calculate('abc')).toBe(26);
    expect(calc.calculate('aB3')).toBe(26 + 26 + 10);
    expect(calc.calculate('aB3!_#')).toBe(94);
  });

  it('counts each unknown character once', () => {
    expect(calc.calculate('üü')).toBe(1);
    expect(calc.calculate('üé')).toBe(2);
  });

  it('returns 0 for empty input', () => {
    expect(calc.calculate('')).toBe(0);
  });
});

describe('RepeatCollapser', () => {
  it('collapses runs of 3 or more identical characters', () => {
    expect(new RepeatCollapser().collapse('aaaa')).toBe('aa');
    expect(new RepeatCollapser().collapse('aabbccc')).toBe('aabbcc');
  });

  it('respects maxStreak override', () => {
    expect(new RepeatCollapser(1).collapse('aabbb')).toBe('ab');
    expect(new RepeatCollapser(3).collapse('aaaa')).toBe('aaa');
  });

  it('passes through inputs with no triplets', () => {
    expect(new RepeatCollapser().collapse('abab')).toBe('abab');
    expect(new RepeatCollapser().collapse('')).toBe('');
  });
});

describe('SequenceCollapser', () => {
  const alpha = 'abcdefghijklmnopqrstuvwxyz';

  it('collapses 3+ consecutive sequence chars (case-insensitive)', () => {
    expect(new SequenceCollapser(alpha).collapse('Xabcdef')).toBe('Xab');
    expect(new SequenceCollapser(alpha).collapse('XABCDEF')).toBe('XAB');
  });

  it('keeps 2 in a row', () => {
    expect(new SequenceCollapser(alpha).collapse('Mab')).toBe('Mab');
  });

  it('static forBoth returns forward and reversed collapsers', () => {
    const [forward, reversed] = SequenceCollapser.forBoth('abc');
    expect(forward!.collapse('abc')).toBe('ab');
    expect(reversed!.collapse('cba')).toBe('cb');
  });
});

describe('EffectiveLengthCalculator', () => {
  it('chains collapsers in order', () => {
    const calc = new EffectiveLengthCalculator([new RepeatCollapser()]);
    expect(calc.calculate('aaaabbbb')).toBe(4);
  });

  it('returns raw length when no collapsers', () => {
    const calc = new EffectiveLengthCalculator([]);
    expect(calc.calculate('abc')).toBe(3);
  });
});

describe('PasswordEntropyCalculator', () => {
  const calc = new PasswordEntropyCalculator(
    new BaseCalculator(DEFAULT_CHARACTER_SETS),
    new EffectiveLengthCalculator([new RepeatCollapser()]),
  );

  it('calculate() equals details().entropy', () => {
    expect(calc.calculate('Hello')).toBe(calc.details('Hello').entropy);
  });

  it('details() returns the full breakdown', () => {
    const d = calc.details('abc');
    expect(d.base).toBe(26);
    expect(d.length).toBe(3);
    expect(d.effectiveLength).toBe(3);
    expect(d.entropy).toBeCloseTo(3 * Math.log2(26), 2);
  });

  it('returns zero entropy for empty input', () => {
    const d = calc.details('');
    expect(d).toEqual({ base: 0, length: 0, effectiveLength: 0, entropy: 0 });
  });
});

describe('PasswordValidator (direct instantiation)', () => {
  const validator = new PasswordValidator(
    new PasswordEntropyCalculator(
      new BaseCalculator(DEFAULT_CHARACTER_SETS),
      new EffectiveLengthCalculator([new RepeatCollapser()]),
    ),
    50,
  );

  it('validate returns boolean', () => {
    expect(validator.validate('Ololo_123!')).toBe(true);
    expect(validator.validate('abc')).toBe(false);
  });

  it('getEntropy and details surface raw numbers', () => {
    expect(typeof validator.getEntropy('abc')).toBe('number');
    expect(validator.details('abc').length).toBe(3);
  });

  it('check returns IValidationResult with minEntropy echoed back', () => {
    const result = validator.check('abc');
    expect(result.valid).toBe(false);
    expect(result.minEntropy).toBe(50);
    expect(result.message).toContain('below');
  });
});
