import { z } from 'zod';

export namespace CollapserCommand {
  export const sequenceSchema = z.string().min(1, {
    message: 'sequence must be a non-empty string',
  });

  export const maxStreakSchema = z
    .number()
    .int()
    .positive({ message: 'maxStreak must be a positive integer' });

  export const patternSchema = z.object({
    collapse: z.custom<(password: string) => string>(
      (value) => typeof value === 'function',
      { message: 'collapse must be a function' },
    ),
  });

  export type Sequence = z.infer<typeof sequenceSchema>;
  export type MaxStreak = z.infer<typeof maxStreakSchema>;
  export type Pattern = z.infer<typeof patternSchema>;
}
