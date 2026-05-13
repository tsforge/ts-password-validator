import type { IPatternCollapser } from './interfaces';

export class EffectiveLengthCalculator {
  constructor(private readonly collapsers: readonly IPatternCollapser[]) {}

  public calculate(password: string): number {
    const reduced = this.collapsers.reduce(
      (current, collapser) => collapser.collapse(current),
      password,
    );
    return reduced.length;
  }
}
