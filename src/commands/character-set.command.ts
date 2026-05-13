import { z } from 'zod';

export namespace CharacterSetCommand {
  export const charsSchema = z.string().min(1, {
    message: 'CharacterSet chars must be a non-empty string',
  });

  export type Chars = z.infer<typeof charsSchema>;
}
