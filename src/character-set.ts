import { assertSchema } from './commands/assert';
import { CharacterSetCommand } from './commands/character-set.command';

export class CharacterSet {
  public readonly chars: string;

  constructor(chars: string) {
    assertSchema(CharacterSetCommand.charsSchema, chars, 'CharacterSet chars');
    this.chars = chars;
  }

  public contains(char: string): boolean {
    return this.chars.includes(char);
  }

  public get size(): number {
    return this.chars.length;
  }
}
