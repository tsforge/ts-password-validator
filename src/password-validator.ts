import type { StrengthCommand } from './commands';
import { DEFAULT_STRENGTH_THRESHOLDS } from './constants';
import type { IEntropyDetails, IValidationResult } from './interfaces';
import type { PasswordEntropyCalculator } from './password-entropy-calculator';
import { classifyStrength } from './strength';

export class PasswordValidator {
  constructor(
    private readonly calculator: PasswordEntropyCalculator,
    private readonly minEntropy: number,
    private readonly strengthThresholds: readonly StrengthCommand.Threshold[] = DEFAULT_STRENGTH_THRESHOLDS,
  ) {}

  public validate(password: string): boolean {
    return this.calculator.calculate(password) >= this.minEntropy;
  }

  public getEntropy(password: string): number {
    return this.calculator.calculate(password);
  }

  public details(password: string): IEntropyDetails {
    return this.calculator.details(password);
  }

  public check(password: string): IValidationResult {
    const details = this.calculator.details(password);
    const valid = details.entropy >= this.minEntropy;
    const strength = classifyStrength(details.entropy, this.strengthThresholds);
    const message = valid
      ? `Password entropy ${details.entropy.toFixed(1)} bits meets the required ${this.minEntropy} bits (strength: ${strength}).`
      : `Password entropy ${details.entropy.toFixed(1)} bits is below the required ${this.minEntropy} bits. Try a longer or more varied password (strength: ${strength}).`;
    return {
      ...details,
      valid,
      strength,
      minEntropy: this.minEntropy,
      message,
    };
  }
}
