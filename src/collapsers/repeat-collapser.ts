import { assertSchema, CollapserCommand } from '../commands';
import type { IPatternCollapser } from '../interfaces';

export class RepeatCollapser implements IPatternCollapser {
  private readonly maxStreak: number;

  constructor(maxStreak: number = 2) {
    assertSchema(CollapserCommand.maxStreakSchema, maxStreak, 'maxStreak');
    this.maxStreak = maxStreak;
  }

  public collapse(password: string): string {
    let result = '';
    let streak = 1;

    for (let i = 0; i < password.length; i++) {
      streak = i > 0 && password[i] === password[i - 1] ? streak + 1 : 1;
      if (streak <= this.maxStreak) result += password[i];
    }

    return result;
  }
}
