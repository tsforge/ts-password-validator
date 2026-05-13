import { z } from 'zod';

export namespace PasswordCommand {
  export const schema = z.string({
    error: (issue) => `password must be a string (got ${typeof issue.input}).`,
  });

  export type Type = z.infer<typeof schema>;
}
