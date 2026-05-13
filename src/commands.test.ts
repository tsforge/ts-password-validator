import { describe, expect, it } from 'vitest';

import {
  assertSchema,
  PasswordCommand,
  ValidatorOptionsCommand,
} from './commands';

describe('assertSchema', () => {
  it('returns the parsed value on success', () => {
    expect(assertSchema(PasswordCommand.schema, 'hello', 'password')).toBe(
      'hello',
    );
  });

  it('throws TypeError prefixed with the label', () => {
    expect(() =>
      assertSchema(PasswordCommand.schema, 42 as unknown, 'password'),
    ).toThrow(TypeError);
    expect(() =>
      assertSchema(PasswordCommand.schema, 42 as unknown, 'password'),
    ).toThrow(/^Invalid password:/);
  });

  it('surfaces nested zod paths in the message', () => {
    expect(() =>
      assertSchema(
        ValidatorOptionsCommand.schema,
        { minEntropy: -5 } as unknown,
        'options',
      ),
    ).toThrow(/minEntropy/);
  });
});
