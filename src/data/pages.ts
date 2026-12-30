import type { BuiltInPage } from '../domain/types.ts';

/** The page that shows the body picture instead of a grid (B12). */
export const bodyPageId = 'body';
/** The page that also shows the quick phrases (section 4.4). */
export const phrasesPageId = 'phrases';

// The folders of section 4.4, in the order of the folder row. After a release,
// add new words only at the end of a page, so no word moves (W11).
// Which word opens which page is in mainBoard.ts (opensPage).
export const pages: readonly BuiltInPage[] = [
  {
    id: 'verbs',
    title: 'أفعال',
    inFolderRow: true,
    words: [
      'take',
      'put',
      'sit',
      'sleep',
      'talk',
      'listen',
      'read',
      'get_dressed',
      'wash',
      'cook',
      'draw',
      'write',
    ],
  },
  {
    id: 'feelings',
    title: 'مشاعر ووصف',
    inFolderRow: true,
    words: [
      'happy',
      'sad',
      'scared',
      'tired',
      'angry',
      'boring',
      'nice',
      'not_adj',
      'dont_like_it',
      'cold',
      'hot',
      'big',
      'small',
    ],
  },
  {
    id: 'people',
    title: 'أشخاص',
    inFolderRow: true,
    words: [
      'mum',
      'dad',
      'brother',
      'sister',
      'grandma',
      'grandpa',
      'friend',
      'teacher',
    ],
  },
  {
    id: 'places',
    title: 'أماكن',
    inFolderRow: true,
    words: [
      'here',
      'there',
      'home',
      'school',
      'shop',
      'park',
      'hospital',
    ],
  },
  {
    id: 'phrases',
    title: 'أسئلة وجمل',
    inFolderRow: true,
    words: [
      'who',
      'when',
      'why',
      'how',
    ],
  },
  {
    id: 'food',
    title: 'الأكل',
    inFolderRow: false,
    words: [
      'bread',
      'rice',
      'chicken',
      'egg',
      'cheese',
      'soup',
      'apple',
      'banana',
      'chocolate',
    ],
  },
  {
    id: 'drinks',
    title: 'المشروبات',
    inFolderRow: false,
    words: [
      'water',
      'milk',
      'juice',
      'tea',
    ],
  },
  {
    id: 'toys',
    title: 'ألعاب',
    inFolderRow: false,
    words: [
      'ball',
      'doll',
      'toy_car',
      'blocks',
      'teddy',
      'puzzle',
      'bubbles',
      'balloon',
      'swing',
      'slide',
      'bicycle',
      'music',
      'colours',
    ],
  },
  { id: bodyPageId, title: 'وين الوجع؟', inFolderRow: false, words: [] },
];
