import type { SymbolItem, WordType } from '../domain/types.ts';

type Forms = {
  /** Said by a woman or girl (B8). */
  speakerWoman?: string;
  /** Said to a woman or to a group (B9). */
  woman?: string;
  group?: string;
};

/** One built-in Jordanian word. Its picture has the same ID. */
export function word(
  id: string,
  type: WordType,
  text: string,
  { speakerWoman, woman, group }: Forms = {},
): SymbolItem {
  const feminine = speakerWoman ?? woman;
  return {
    id,
    type,
    image: id,
    wording: {
      jo: {
        agreesWith: speakerWoman ? 'speaker' : woman || group ? 'listener' : 'none',
        base: { text },
        ...(feminine ? { feminine: { text: feminine } } : {}),
        ...(group ? { plural: { text: group } } : {}),
      },
    },
    builtIn: true,
  };
}
