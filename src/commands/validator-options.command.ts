import { z } from 'zod';
import { CharacterSet } from '../character-set';
import { CollapserCommand } from './collapser.command';
import { StrengthCommand } from './strength.command';

export namespace ValidatorOptionsCommand {
  export const schema = z
    .object({
      minEntropy: z.number().nonnegative().optional(),
      characterSets: z
        .array(
          z.instanceof(CharacterSet, {
            message: 'expected a CharacterSet instance',
          }),
        )
        .optional(),
      sequences: z.array(CollapserCommand.sequenceSchema).optional(),
      collapsers: z.array(CollapserCommand.patternSchema).optional(),
      strengthThresholds: StrengthCommand.thresholdsSchema.optional(),
    })
    .strict();

  export type Type = z.infer<typeof schema>;
}
