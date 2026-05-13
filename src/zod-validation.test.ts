import { describe, expect, it } from 'vitest';

import { CharacterSet } from './character-set';
import { RepeatCollapser, SequenceCollapser } from './collapsers';
import { PASSWORD_STRENGTH } from './constants';
import { createPasswordValidator } from './factory';
import {
  getPasswordEntropy,
  validatePasswordEntropy,
} from './password-entropy';
import { classifyStrength } from './strength';
import { getEntropyDetails, validatePassword } from './validate';

describe('zod input validation - public functions', () => {
  it('validatePassword rejects non-string password', () => {
    expect(() => validatePassword(123 as unknown as string)).toThrow(TypeError);
    expect(() => validatePassword(null as unknown as string)).toThrow(
      /password/,
    );
    expect(() => validatePassword(undefined as unknown as string)).toThrow(
      /password/,
    );
  });

  it('validatePassword rejects negative minEntropy', () => {
    expect(() => validatePassword('x', { minEntropy: -1 })).toThrow(
      /minEntropy/,
    );
  });

  it('validatePassword rejects unknown option keys', () => {
    expect(() =>
      validatePassword('x', { bogus: true } as unknown as Record<
        string,
        never
      >),
    ).toThrow(/bogus|Unrecognized/);
  });

  it('validatePassword rejects malformed strengthThresholds', () => {
    expect(() =>
      validatePassword('x', {
        strengthThresholds: [
          {
            entropy: 'bad' as unknown as number,
            strength: PASSWORD_STRENGTH.fair,
          },
        ],
      }),
    ).toThrow(/entropy|strengthThresholds/);

    expect(() =>
      validatePassword('x', {
        strengthThresholds: [{ entropy: 10, strength: 'invalid' as never }],
      }),
    ).toThrow(/strength|enum|invalid/i);
  });

  it('getPasswordEntropy rejects non-string', () => {
    expect(() => getPasswordEntropy({} as unknown as string)).toThrow(
      TypeError,
    );
  });

  it('validatePasswordEntropy rejects non-string', () => {
    expect(() => validatePasswordEntropy(42 as unknown as string)).toThrow(
      TypeError,
    );
  });

  it('getEntropyDetails rejects non-string', () => {
    expect(() => getEntropyDetails(false as unknown as string)).toThrow(
      TypeError,
    );
  });

  it('classifyStrength rejects non-finite entropy', () => {
    expect(() => classifyStrength(NaN)).toThrow(/entropy/);
    expect(() => classifyStrength(Infinity)).toThrow(/entropy/);
    expect(() => classifyStrength('high' as unknown as number)).toThrow(
      /entropy/,
    );
  });

  it('createPasswordValidator rejects bad characterSets shape', () => {
    expect(() =>
      createPasswordValidator({
        characterSets: ['not a CharacterSet'] as unknown as CharacterSet[],
      }),
    ).toThrow(/characterSets|CharacterSet instance/);
  });

  it('createPasswordValidator rejects empty-string sequence', () => {
    expect(() => createPasswordValidator({ sequences: [''] })).toThrow(
      /sequences|non-empty/,
    );
  });
});

describe('zod input validation - class constructors', () => {
  it('CharacterSet rejects empty string', () => {
    expect(() => new CharacterSet('')).toThrow(/CharacterSet chars/);
  });

  it('CharacterSet rejects non-string', () => {
    expect(() => new CharacterSet(123 as unknown as string)).toThrow(TypeError);
  });

  it('RepeatCollapser rejects non-positive maxStreak', () => {
    expect(() => new RepeatCollapser(0)).toThrow(/maxStreak/);
    expect(() => new RepeatCollapser(-1)).toThrow(/maxStreak/);
    expect(() => new RepeatCollapser(1.5)).toThrow(/maxStreak|integer/);
  });

  it('SequenceCollapser rejects empty sequence', () => {
    expect(() => new SequenceCollapser('')).toThrow(/sequence/);
  });

  it('SequenceCollapser rejects bad maxStreak', () => {
    expect(() => new SequenceCollapser('abc', 0)).toThrow(/maxStreak/);
  });
});

describe('happy paths still work', () => {
  it('default validatePassword returns IValidationResult', () => {
    const r = validatePassword('Ololo_123!');
    expect(r.valid).toBe(true);
    expect(r.strength).toBe(PASSWORD_STRENGTH.fair);
  });

  it('new CharacterSet with valid chars', () => {
    const cs = new CharacterSet('abc');
    expect(cs.size).toBe(3);
    expect(cs.contains('b')).toBe(true);
  });

  it('new RepeatCollapser with default maxStreak', () => {
    expect(new RepeatCollapser().collapse('aaaa')).toBe('aa');
  });

  it('new SequenceCollapser with valid args', () => {
    expect(new SequenceCollapser('abcdef').collapse('Xabcdef')).toBe('Xab');
  });
});
