import { actions } from './actions.ts';
import { describing } from './describing.ts';
import { food } from './food.ts';
import { home } from './home.ts';
import { outside } from './outside.ts';
import { people } from './people.ts';
import { school } from './school.ts';
import { talking } from './talking.ts';
import { time } from './time.ts';
import type { LibraryTopic } from './topic.ts';

const all = [
  ...talking,
  ...actions,
  ...describing,
  ...people,
  ...food,
  ...home,
  ...school,
  ...outside,
  ...time,
];

/** The topics of the word library, in the order the adult sees them. */
export const libraryTopics: readonly LibraryTopic[] = all.map(({ topic }) => topic);

/** The library's new words. They are on no page until an adult adds them. */
export const topicWords = all.flatMap(({ symbols }) => symbols);
