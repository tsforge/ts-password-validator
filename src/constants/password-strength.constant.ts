export const PASSWORD_STRENGTH = {
  veryWeak: 'very-weak',
  weak: 'weak',
  fair: 'fair',
  strong: 'strong',
  veryStrong: 'very-strong',
} as const;

export type TPasswordStrength =
  (typeof PASSWORD_STRENGTH)[keyof typeof PASSWORD_STRENGTH];
