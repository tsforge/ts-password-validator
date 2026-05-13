import type { ZodType } from 'zod';

/**
 * Runs `schema.safeParse(value)` and throws a flat `TypeError` listing every
 * issue if it fails. Used by every public entry point to validate inputs.
 */
export const assertSchema = <T>(
  schema: ZodType<T>,
  value: unknown,
  label: string,
): T => {
  const result = schema.safeParse(value);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => {
        const path = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
        return `${path}${issue.message}`;
      })
      .join('; ');
    throw new TypeError(`Invalid ${label}: ${issues}`);
  }
  return result.data;
};
