import type { ProfileSettings, WordType } from '../domain/types.ts';
import type { TileStyle } from '../domain/tileStyle.ts';
import { colors, fills } from './tokens.ts';

/** Every background is light and every text is dark, so all pairs are clear (D8). */
export const tileBackgrounds: Record<NonNullable<TileStyle['background']>, string> = {
  white: colors.surface,
  grey: colors.pressed,
  yellow: fills.person,
  green: fills.verb,
  blue: fills.describe,
  orange: fills.thing,
  purple: fills.question,
  red: fills.refuse,
  pink: fills.social,
};

export const tileBorders: Record<NonNullable<TileStyle['border']>, string> = {
  black: colors.heading,
  yellow: colors.person,
  green: colors.verb,
  blue: colors.describe,
  orange: colors.thing,
  purple: colors.question,
  red: colors.refuse,
  pink: colors.social,
};

export const tileTexts: Record<NonNullable<TileStyle['text']>, string> = {
  black: colors.heading,
  blue: '#0D47A1',
  green: '#1B5E20',
  red: '#9B1111',
  purple: '#4A148C',
};

const thicknessSteps = { none: 0, thin: 0.5, normal: 1, thick: 1.8 } as const;

/** One square's look: its own choices, then the profile's, then its type's. */
export function tileLook(
  word: { type: WordType; style?: TileStyle },
  settings: Pick<ProfileSettings, 'fullColour' | 'tileStyle'>,
  normalBorder: number,
) {
  const style: TileStyle = { ...settings.tileStyle, ...word.style };
  return {
    background: style.background
      ? tileBackgrounds[style.background]
      : settings.fullColour
        ? fills[word.type]
        : colors.surface,
    border: style.border ? tileBorders[style.border] : colors[word.type],
    borderWidth: Math.round(normalBorder * thicknessSteps[style.thickness ?? 'normal']),
    text: tileTexts[style.text ?? 'black'],
    weight: style.bold === false ? ('400' as const) : ('700' as const),
    textSize: style.textSize ?? ('normal' as const),
    textOnTop: style.textPlace === 'top',
  };
}
