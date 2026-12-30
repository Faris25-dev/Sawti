import { pages } from '../data/pages';
import type { Page } from '../domain/types';
import { resolvePageName, type SpokenWord } from '../domain/wording';
import { boardCopy } from '../strings/ar';

const builtInNames = new Map([
  ...pages.map(({ id, title }) => [id, title] as const),
  ['more', boardCopy.more] as const,
]);

/** What a folder button says when it is pressed (B20). */
export const folderName = (page: Pick<Page, 'id' | 'title'>): SpokenWord =>
  resolvePageName(page, builtInNames.get(page.id));

/** المزيد looks like a folder and speaks like one. */
export const moreFolder = { id: 'more', title: boardCopy.more };
