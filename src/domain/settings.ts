import { defaultProfileSettings } from '../data/defaultProfileSettings.ts';
import { isValidGrid, readyMadeGrid } from './grid.ts';
import { repairStyle } from './tileStyle.ts';
import type { GridSize, Orientation, ProfileSettings } from './types.ts';

/** The defaults in data/, with the board size as columns and rows (C5, C7). */
export function defaultSettings(
  orientation: Orientation = defaultProfileSettings.orientation,
): ProfileSettings {
  return {
    ...defaultProfileSettings,
    orientation,
    gridSize: readyMadeGrid(defaultProfileSettings.gridSize, orientation),
    folderOverflow: 'basic',
    tileStyle: {},
  };
}

const choices = {
  orientation: ['upright', 'sideways'],
  folderOverflow: ['basic', 'next', 'scroll'],
  afterWord: ['stay', 'return'],
  speakOn: ['everyTap', 'speakButton'],
  speakSentence: ['whole', 'words'],
  touch: ['press', 'hold', 'release'],
  labels: ['both', 'picture', 'word'],
  look: ['child', 'adult'],
} as const;

/** Colours belong to one word, so the type's colours stay on the rest (D12). */
function repairShared(saved: unknown): ProfileSettings['tileStyle'] {
  const { background: _background, border: _border, text: _text, ...shared } =
    repairStyle(saved);
  return shared;
}

const inRange = (value: unknown, low: number, high: number): value is number =>
  typeof value === 'number' && value >= low && value <= high;

/** Uses the default for every setting that is missing or broken (C7). */
export function repairSettings(
  saved: { [Key in keyof ProfileSettings]?: unknown },
): ProfileSettings {
  const pick = <Key extends keyof typeof choices>(
    key: Key,
    fallback: (typeof choices)[Key][number],
  ): (typeof choices)[Key][number] =>
    choices[key].find((choice) => choice === saved[key]) ?? fallback;
  const flag = (value: unknown, fallback: boolean) =>
    typeof value === 'boolean' ? value : fallback;

  const orientation = pick('orientation', defaultProfileSettings.orientation);
  const defaults = defaultSettings(orientation);
  const grid = saved.gridSize as Partial<GridSize> | null | undefined;
  const gridSize = {
    columns: Number(grid?.columns),
    rows: Number(grid?.rows),
  };
  return {
    orientation,
    gridSize: isValidGrid(gridSize, orientation) ? gridSize : defaults.gridSize,
    urgentRow: flag(saved.urgentRow, defaults.urgentRow),
    folderOverflow: pick('folderOverflow', defaults.folderOverflow),
    afterWord: pick('afterWord', defaults.afterWord),
    speakOn: pick('speakOn', defaults.speakOn),
    speakSentence: pick('speakSentence', defaults.speakSentence),
    touch: pick('touch', defaults.touch),
    ignoreDoubleTaps: flag(saved.ignoreDoubleTaps, defaults.ignoreDoubleTaps),
    labels: pick('labels', defaults.labels),
    fullColour: flag(saved.fullColour, defaults.fullColour),
    tileStyle: repairShared(saved.tileStyle),
    look: pick('look', defaults.look),
    volume: inRange(saved.volume, 0, 1) ? saved.volume : defaults.volume,
    speed: inRange(saved.speed, 0.5, 2) ? saved.speed : defaults.speed,
  };
}
