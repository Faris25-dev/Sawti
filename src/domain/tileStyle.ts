// How an adult can change the look of a square (D15). Colours are saved by
// name, so the design can change them without touching saved boards.

export const backgroundNames = [
  'white', 'grey', 'yellow', 'green', 'blue', 'orange', 'purple', 'red', 'pink',
] as const;
export const borderNames = [
  'black', 'yellow', 'green', 'blue', 'orange', 'purple', 'red', 'pink',
] as const;
export const textNames = ['black', 'blue', 'green', 'red', 'purple'] as const;
export const thicknessNames = ['none', 'thin', 'normal', 'thick'] as const;
export const textSizeNames = ['small', 'normal', 'big', 'biggest'] as const;

/** The choices that an adult can also set once for every word. */
export type SharedStyle = {
  thickness?: (typeof thicknessNames)[number];
  textSize?: (typeof textSizeNames)[number];
  bold?: boolean;
  textPlace?: 'top' | 'bottom';
};

/** A missing field follows the profile, then the word's type (D12). */
export type TileStyle = SharedStyle & {
  background?: (typeof backgroundNames)[number];
  border?: (typeof borderNames)[number];
  text?: (typeof textNames)[number];
};

const allowed = {
  background: backgroundNames,
  border: borderNames,
  text: textNames,
  thickness: thicknessNames,
  textSize: textSizeNames,
  bold: [true, false],
  textPlace: ['top', 'bottom'],
} as const;

/** Keeps the fields this version knows, and drops everything else (C7). */
export function repairStyle(saved: unknown): TileStyle {
  if (typeof saved !== 'object' || saved === null) return {};
  return Object.fromEntries(
    Object.entries(allowed).flatMap(([key, values]) => {
      const value = (saved as Record<string, unknown>)[key];
      return (values as readonly unknown[]).includes(value) ? [[key, value]] : [];
    }),
  );
}

export const readStyle = (text: string | null): TileStyle => {
  try {
    return repairStyle(JSON.parse(text ?? '{}'));
  } catch {
    return {}; // A broken look must never stop a board from opening.
  }
};

const textSteps = { small: 0.8, normal: 1, big: 1.25, biggest: 1.5 } as const;
// A letter of the app's font is at most about this part of the text size.
const letterWidth = 0.6;
const twoLineLimit = 1.2;

/**
 * The size of the word. A bigger text stops growing before the word would
 * break in the middle or push the picture out (D6).
 */
export function styledTextSize(
  text: string,
  normal: number,
  width: number,
  smallest: number,
  size: SharedStyle['textSize'] = 'normal',
): number {
  const step = textSteps[size];
  if (step <= 1) return Math.max(Math.min(smallest, normal), Math.floor(normal * step));
  const words = text.trim().split(/\s+/);
  const longest = Math.max(1, ...words.map((word) => word.length));
  const wanted = normal * (words.length > 1 ? Math.min(step, twoLineLimit) : step);
  return Math.floor(Math.max(normal, Math.min(wanted, width / (longest * letterWidth))));
}
