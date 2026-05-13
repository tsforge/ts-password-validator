import type { CharacterSet } from './character-set';

export class BaseCalculator {
  constructor(private readonly characterSets: readonly CharacterSet[]) {}

  public calculate(password: string): number {
    const usedSets = new Set<CharacterSet>();
    const unknownChars = new Set<string>();

    for (const char of password) {
      const matched = this.characterSets.find((set) => set.contains(char));
      if (matched) {
        usedSets.add(matched);
      } else {
        unknownChars.add(char);
      }
    }

    let base = 0;
    for (const set of usedSets) base += set.size;
    return base + unknownChars.size;
  }
}
