import { z } from 'zod';
// Direct import (not via `../constants` barrel) to avoid a runtime cycle:
//   commands → constants → collapsers → commands.
// See docs/why-direct-imports.md if you're tempted to "shorten" this path.
import { PASSWORD_STRENGTH } from '../constants/password-strength.constant';

export namespace StrengthCommand {
  export const passwordStrengthSchema = z.enum([
    PASSWORD_STRENGTH.veryWeak,
    PASSWORD_STRENGTH.weak,
    PASSWORD_STRENGTH.fair,
    PASSWORD_STRENGTH.strong,
    PASSWORD_STRENGTH.veryStrong,
  ]);

  export const entropySchema = z.number().finite();

  export const thresholdSchema = z.object({
    entropy: z.number().finite().nonnegative(),
    strength: passwordStrengthSchema,
  });

  export const thresholdsSchema = z.array(thresholdSchema);

  export type Entropy = z.infer<typeof entropySchema>;
  export type Threshold = z.infer<typeof thresholdSchema>;
  export type Thresholds = z.infer<typeof thresholdsSchema>;
}
