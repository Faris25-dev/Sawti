import type {
  Dialect,
  Listener,
  Profile,
  Speaker,
  WordType,
  Wording,
} from '../domain/preferences.ts';

export type MainBoardSymbol = {
  id: string;
  type: WordType;
  icon: string;
  wording: Partial<Record<Dialect, Wording>>;
  row: number;
  column: number;
  builtIn: true;
  urgent?: true;
  opensPage?: string;
};

function word(
  id: string,
  type: WordType,
  text: string,
  row: number,
  column: number,
  options: {
    woman?: string;
    group?: string;
    urgent?: true;
    opensPage?: string;
  } = {},
): MainBoardSymbol {
  const hasListenerForms = Boolean(options.woman || options.group);
  const jordanian: Wording = {
    agreesWith: hasListenerForms ? 'listener' : 'none',
    base: { text },
    ...(options.woman ? { feminine: { text: options.woman } } : {}),
    ...(options.group ? { plural: { text: options.group } } : {}),
  };
  return {
    id,
    type,
    icon: id,
    wording: { jo: jordanian },
    row,
    column,
    builtIn: true,
    ...(options.urgent ? { urgent: true } : {}),
    ...(options.opensPage ? { opensPage: options.opensPage } : {}),
  };
}

// Column 1 is the right-most square. Keep this list as placement data,
// independent of the order in which the interface renders its cells.
export const mainBoard: readonly MainBoardSymbol[] = [
  word('i', 'person', 'أنا', 1, 1),
  word('you', 'person', 'إنت', 1, 2, { woman: 'إنتِ', group: 'إنتو' }),
  word('this', 'person', 'هاد', 1, 3),
  word('what', 'question', 'شو', 1, 4),

  word('want', 'verb', 'بدي', 2, 1),
  word('like', 'verb', 'بحب', 2, 2),
  word('go', 'verb', 'أروح', 2, 3, { opensPage: 'places' }),
  word('where', 'question', 'وين', 2, 4),

  word('eat', 'verb', 'آكل', 3, 1, { opensPage: 'food' }),
  word('drink', 'verb', 'أشرب', 3, 2, { opensPage: 'drinks' }),
  word('play', 'verb', 'ألعب', 3, 3, { opensPage: 'toys' }),
  word('more', 'describe', 'كمان', 3, 4),

  word('give_me', 'verb', 'أعطيني', 4, 1, { group: 'أعطوني' }),
  word('look', 'verb', 'شوف', 4, 2, { woman: 'شوفي', group: 'شوفوا' }),
  word('open', 'verb', 'افتح', 4, 3, {
    woman: 'افتحي',
    group: 'افتحوا',
    opensPage: 'openable',
  }),
  word('come', 'verb', 'تعال', 4, 4, { woman: 'تعالي', group: 'تعالوا' }),

  word('help', 'verb', 'ساعدني', 5, 1, {
    woman: 'ساعديني',
    group: 'ساعدوني',
  }),
  word('wait', 'verb', 'استنى', 5, 2, {
    woman: 'استني',
    group: 'استنوا',
  }),
  word('toilet', 'thing', 'حمّام', 5, 3, { urgent: true }),
  word('yes', 'social', 'آه', 5, 4),

  word('no', 'refuse', 'لا', 6, 1, { urgent: true }),
  word('not', 'refuse', 'ما', 6, 2),
  word('stop', 'refuse', 'خلص', 6, 3, { urgent: true }),
  word('hurts', 'refuse', 'بوجعني', 6, 4, {
    urgent: true,
    opensPage: 'body',
  }),
];

export const sidewaysMainBoardRows = [
  ['i', 'you', 'this', 'what', 'where', 'more'],
  ['want', 'like', 'go', 'eat', 'drink', 'play'],
  ['give_me', 'look', 'open', 'come', 'help', 'wait'],
  ['no', 'not', 'stop', 'toilet', 'yes', 'hurts'],
] as const;

export const urgentSymbols = ['hurts', 'stop', 'toilet', 'no'] as const;

export function chooseWordForm(
  symbol: MainBoardSymbol,
  preferences: Pick<Profile, 'dialect' | 'speaker' | 'listener'>,
): Wording['base'] {
  const wording =
    symbol.wording[preferences.dialect] ?? symbol.wording.jo;
  if (!wording) throw new Error(`No Jordanian wording for ${symbol.id}.`);

  if (wording.agreesWith === 'speaker') {
    return preferences.speaker === 'feminine'
      ? wording.feminine ?? wording.base
      : wording.base;
  }
  if (wording.agreesWith === 'listener') {
    if (preferences.listener === 'woman') {
      return wording.feminine ?? wording.base;
    }
    if (preferences.listener === 'group') {
      return wording.plural ?? wording.base;
    }
  }
  return wording.base;
}

export function wordingForListener(
  symbol: MainBoardSymbol,
  listener: Listener,
): string {
  return chooseWordForm(symbol, {
    dialect: 'jo',
    speaker: 'masculine' satisfies Speaker,
    listener,
  }).text;
}
