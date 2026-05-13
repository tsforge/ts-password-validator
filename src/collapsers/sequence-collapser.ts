import { assertSchema, CollapserCommand } from '../commands';
import type { IPatternCollapser } from '../interfaces';

export class SequenceCollapser implements IPatternCollapser {
  private readonly sequence: string;
  private readonly maxStreak: number;

  constructor(sequence: string, maxStreak: number = 2) {
    assertSchema(CollapserCommand.sequenceSchema, sequence, 'sequence');
    assertSchema(CollapserCommand.maxStreakSchema, maxStreak, 'maxStreak');
    this.sequence = sequence;
    this.maxStreak = maxStreak;
  }

  public collapse(password: string): string {
    const normalized = password.toLowerCase();
    let result = '';
    let streak = 1;

    for (let i = 0; i < normalized.length; i++) {
      if (i > 0) {
        const prev = this.sequence.indexOf(normalized[i - 1]!);
        const curr = this.sequence.indexOf(normalized[i]!);
        streak = prev !== -1 && curr === prev + 1 ? streak + 1 : 1;
      }
      if (streak <= this.maxStreak) result += password[i];
    }

    return result;
  }

  public static forBoth(
    sequence: string,
    maxStreak?: number,
  ): SequenceCollapser[] {
    const reversed = [...sequence].reverse().join('');
    return [
      new SequenceCollapser(sequence, maxStreak),
      new SequenceCollapser(reversed, maxStreak),
    ];
  }
}
