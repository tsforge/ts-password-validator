import type { BaseCalculator } from './base-calculator';
import type { EffectiveLengthCalculator } from './effective-length-calculator';
import type { IEntropyDetails } from './interfaces';

export class PasswordEntropyCalculator {
  constructor(
    private readonly baseCalculator: BaseCalculator,
    private readonly lengthCalculator: EffectiveLengthCalculator,
  ) {}

  public calculate(password: string): number {
    return this.details(password).entropy;
  }

  public details(password: string): IEntropyDetails {
    const base = this.baseCalculator.calculate(password);
    const effectiveLength = this.lengthCalculator.calculate(password);
    const length = [...password].length;
    const entropy =
      base === 0 || effectiveLength === 0
        ? 0
        : effectiveLength * Math.log2(base);
    return { entropy, base, length, effectiveLength };
  }
}
