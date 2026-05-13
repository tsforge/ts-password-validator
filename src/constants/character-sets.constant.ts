import { CharacterSet } from '../character-set';

export const DEFAULT_CHARACTER_SETS: readonly CharacterSet[] = [
  new CharacterSet('!@$&*'),
  new CharacterSet('_-., '),
  new CharacterSet(`"#%'()+/:;<=>?[\\]^{|}~`),
  new CharacterSet('abcdefghijklmnopqrstuvwxyz'),
  new CharacterSet('ABCDEFGHIJKLMNOPQRSTUVWXYZ'),
  new CharacterSet('0123456789'),
];
