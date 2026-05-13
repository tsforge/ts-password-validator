import { RepeatCollapser, SequenceCollapser } from '../collapsers';
import type { IPatternCollapser } from '../interfaces';
import { DEFAULT_SEQUENCES } from './sequences.constant';

export const DEFAULT_COLLAPSERS: readonly IPatternCollapser[] = [
  new RepeatCollapser(),
  ...DEFAULT_SEQUENCES.flatMap((seq) => SequenceCollapser.forBoth(seq)),
];
