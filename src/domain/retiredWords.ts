// Words that left the app, for boards that were saved with them. A saved board
// keeps its shape: only the retired word's own square changes (H4, W11).
import type { ProfileData } from './profileData.ts';

/** The old main-board word, and the one that takes its square. */
const retired = { id: 'do', replacement: 'give_me', page: 'do' } as const;

/** Use it on every profile that comes from the database or from a backup. */
export function replaceRetiredWords(data: ProfileData): ProfileData {
  const { [retired.id]: _change, ...changes } = data.changes;
  return {
    ...data,
    changes,
    layouts: data.layouts.map((layout) => {
      const replaced = layout.placements.some(
        (item) => item.symbolId === retired.replacement,
      );
      return {
        ...layout,
        placements: layout.placements.flatMap((item) => {
          if (item.symbolId === retired.id) {
            // The adult already placed the new word, so this square is empty.
            if (replaced) return [];
            const { opensPage: _page, ...square } = item;
            return [{ ...square, symbolId: retired.replacement }];
          }
          return item.opensPage === retired.page
            ? [{ ...item, opensPage: null }]
            : [item];
        }),
      };
    }),
    folders: data.folders
      .filter((folder) => folder.pageId !== retired.page)
      .map((folder) => ({
        ...folder,
        words: folder.words.filter((word) => word.symbolId !== retired.id),
      })),
    pages: data.pages.filter((page) => page.id !== retired.page),
  };
}
