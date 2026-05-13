import { BaseCalculator } from './base-calculator';
import {
  DEFAULT_CHARACTER_SETS,
  DEFAULT_COLLAPSERS,
  DEFAULT_MIN_ENTROPY,
} from './constants';
import { EffectiveLengthCalculator } from './effective-length-calculator';
import { PasswordEntropyCalculator } from './password-entropy-calculator';
import { PasswordValidator } from './password-validator';

export const defaultEntropyCalculator = new PasswordEntropyCalculator(
  new BaseCalculator(DEFAULT_CHARACTER_SETS),
  new EffectiveLengthCalculator(DEFAULT_COLLAPSERS),
);

export const defaultPasswordValidator = new PasswordValidator(
  defaultEntropyCalculator,
  DEFAULT_MIN_ENTROPY,
);
