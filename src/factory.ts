import { BaseCalculator } from './base-calculator';
import { RepeatCollapser, SequenceCollapser } from './collapsers';
import { assertSchema, ValidatorOptionsCommand } from './commands';
import {
  DEFAULT_CHARACTER_SETS,
  DEFAULT_COLLAPSERS,
  DEFAULT_MIN_ENTROPY,
  DEFAULT_STRENGTH_THRESHOLDS,
} from './constants';
import { EffectiveLengthCalculator } from './effective-length-calculator';
import { PasswordEntropyCalculator } from './password-entropy-calculator';
import { PasswordValidator } from './password-validator';

/**
 * Builds a fully wired `PasswordValidator` from a partial options bag.
 * Every option falls back to the default - pass only what you want to
 * override.
 *
 * - `collapsers` wins over `sequences` if both are provided.
 * - `sequences` rebuilds the default pipeline (repeats + forward/reverse
 *   sequence collapsers) using the supplied list.
 */
export const createPasswordValidator = (
  options: ValidatorOptionsCommand.Type = {},
): PasswordValidator => {
  assertSchema(ValidatorOptionsCommand.schema, options, 'options');

  const characterSets = options.characterSets ?? DEFAULT_CHARACTER_SETS;
  const collapsers =
    options.collapsers ??
    (options.sequences
      ? [
          new RepeatCollapser(),
          ...options.sequences.flatMap((seq) => SequenceCollapser.forBoth(seq)),
        ]
      : DEFAULT_COLLAPSERS);
  const minEntropy = options.minEntropy ?? DEFAULT_MIN_ENTROPY;
  const strengthThresholds =
    options.strengthThresholds ?? DEFAULT_STRENGTH_THRESHOLDS;

  return new PasswordValidator(
    new PasswordEntropyCalculator(
      new BaseCalculator(characterSets),
      new EffectiveLengthCalculator(collapsers),
    ),
    minEntropy,
    strengthThresholds,
  );
};
