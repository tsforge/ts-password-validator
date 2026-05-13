import {
  assertSchema,
  PasswordCommand,
  ValidatorOptionsCommand,
} from './commands';
import { defaultPasswordValidator } from './defaults';
import { createPasswordValidator } from './factory';
import type { IEntropyDetails, IValidationResult } from './interfaces';

/**
 * Validates a password and returns a rich result with entropy, strength,
 * and a human-readable message. Pass `options` to override the minimum
 * entropy, character sets, sequences, collapsers, or strength thresholds.
 *
 * Without options this is equivalent to `defaultPasswordValidator.check(password)`.
 */
export const validatePassword = (
  password: string,
  options: ValidatorOptionsCommand.Type = {},
): IValidationResult => {
  assertSchema(PasswordCommand.schema, password, 'password');
  assertSchema(ValidatorOptionsCommand.schema, options, 'options');

  const validator =
    Object.keys(options).length === 0
      ? defaultPasswordValidator
      : createPasswordValidator(options);
  return validator.check(password);
};

/**
 * Returns the entropy breakdown for a password using default settings:
 * entropy in bits, character pool size (base), code-point length and
 * effective length after collapsing repeats/sequences.
 */
export const getEntropyDetails = (password: string): IEntropyDetails => {
  assertSchema(PasswordCommand.schema, password, 'password');
  return defaultPasswordValidator.details(password);
};
