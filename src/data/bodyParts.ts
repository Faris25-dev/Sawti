import type { Phrase } from '../domain/types.ts';

export type BodyPart = {
  /** Also the ID of its picture. */
  id: string;
  name: string;
};

// Rule B14, in the order of the squares.
export const bodyParts: readonly BodyPart[] = [
  { id: 'head', name: 'راسي' },
  { id: 'eye', name: 'عيني' },
  { id: 'ear', name: 'ذاني' },
  { id: 'tooth', name: 'سني' },
  { id: 'throat', name: 'حلقي' },
  { id: 'chest', name: 'صدري' },
  { id: 'tummy', name: 'بطني' },
  { id: 'back', name: 'ظهري' },
  { id: 'arm', name: 'إيدي' },
  { id: 'leg', name: 'رجلي' },
];

export const amounts = [
  { id: 'a_little', name: 'شوي' },
  { id: 'a_lot', name: 'كثير' },
] as const;

export type Amount = (typeof amounts)[number]['id'];

const pain = (id: string, text: string, image: string): Phrase => ({
  id: `pain_${id}`,
  group: 'pain',
  image,
  wording: { jo: { agreesWith: 'none', base: { text } } },
});

/** Finds the stored sentence for a part, or for a part and an amount. */
export const painPhraseId = (partId: string, amount?: Amount) =>
  amount ? `pain_${partId}_${amount}` : `pain_${partId}`;

// Every sentence is written in full, because the verb changes (B13).
export const painPhrases: readonly Phrase[] = [
  pain('head', 'راسي بوجعني', 'head'),
  pain('head_a_little', 'راسي بوجعني شوي', 'head'),
  pain('head_a_lot', 'راسي بوجعني كثير', 'head'),
  pain('eye', 'عيني بتوجعني', 'eye'),
  pain('eye_a_little', 'عيني بتوجعني شوي', 'eye'),
  pain('eye_a_lot', 'عيني بتوجعني كثير', 'eye'),
  pain('ear', 'ذاني بتوجعني', 'ear'),
  pain('ear_a_little', 'ذاني بتوجعني شوي', 'ear'),
  pain('ear_a_lot', 'ذاني بتوجعني كثير', 'ear'),
  pain('tooth', 'سني بوجعني', 'tooth'),
  pain('tooth_a_little', 'سني بوجعني شوي', 'tooth'),
  pain('tooth_a_lot', 'سني بوجعني كثير', 'tooth'),
  pain('throat', 'حلقي بوجعني', 'throat'),
  pain('throat_a_little', 'حلقي بوجعني شوي', 'throat'),
  pain('throat_a_lot', 'حلقي بوجعني كثير', 'throat'),
  pain('chest', 'صدري بوجعني', 'chest'),
  pain('chest_a_little', 'صدري بوجعني شوي', 'chest'),
  pain('chest_a_lot', 'صدري بوجعني كثير', 'chest'),
  pain('tummy', 'بطني بوجعني', 'tummy'),
  pain('tummy_a_little', 'بطني بوجعني شوي', 'tummy'),
  pain('tummy_a_lot', 'بطني بوجعني كثير', 'tummy'),
  pain('back', 'ظهري بوجعني', 'back'),
  pain('back_a_little', 'ظهري بوجعني شوي', 'back'),
  pain('back_a_lot', 'ظهري بوجعني كثير', 'back'),
  pain('arm', 'إيدي بتوجعني', 'arm'),
  pain('arm_a_little', 'إيدي بتوجعني شوي', 'arm'),
  pain('arm_a_lot', 'إيدي بتوجعني كثير', 'arm'),
  pain('leg', 'رجلي بتوجعني', 'leg'),
  pain('leg_a_little', 'رجلي بتوجعني شوي', 'leg'),
  pain('leg_a_lot', 'رجلي بتوجعني كثير', 'leg'),
];
