import type { TPasswordStrength } from '../constants';
import type { IEntropyDetails } from './entropy-details.interface';

export interface IValidationResult extends IEntropyDetails {
  readonly valid: boolean;
  readonly strength: TPasswordStrength;
  readonly minEntropy: number;
  readonly message: string;
}
