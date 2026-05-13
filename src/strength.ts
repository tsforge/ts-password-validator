import { assertSchema, StrengthCommand } from './commands';
import {
  DEFAULT_STRENGTH_THRESHOLDS,
  PASSWORD_STRENGTH,
  type TPasswordStrength,
} from './constants';

/**
 * Classifies an entropy value into a qualitative strength label.
 * Thresholds are scanned in order; the first one whose `entropy`
 * is `<= entropy` wins. Override the defaults by passing your own
 * sorted-descending list.
 */
export const classifyStrength = (
  entropy: number,
  thresholds: readonly StrengthCommand.Threshold[] = DEFAULT_STRENGTH_THRESHOLDS,
): TPasswordStrength => {
  assertSchema(StrengthCommand.entropySchema, entropy, 'entropy');
  assertSchema(StrengthCommand.thresholdsSchema, thresholds, 'thresholds');

  for (const threshold of thresholds) {
    if (entropy >= threshold.entropy) return threshold.strength;
  }
  return PASSWORD_STRENGTH.veryWeak;
};
