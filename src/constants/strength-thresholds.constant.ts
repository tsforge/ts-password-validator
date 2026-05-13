import type { StrengthCommand } from '../commands';
import { PASSWORD_STRENGTH } from './password-strength.constant';

export const DEFAULT_STRENGTH_THRESHOLDS: readonly StrengthCommand.Threshold[] =
  [
    { entropy: 100, strength: PASSWORD_STRENGTH.veryStrong },
    { entropy: 70, strength: PASSWORD_STRENGTH.strong },
    { entropy: 50, strength: PASSWORD_STRENGTH.fair },
    { entropy: 35, strength: PASSWORD_STRENGTH.weak },
    { entropy: 0, strength: PASSWORD_STRENGTH.veryWeak },
  ];
