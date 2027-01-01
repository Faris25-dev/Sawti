import type { ProfileSettings } from '../domain/preferences.ts';

export const defaultProfileSettings: ProfileSettings = {
  gridSize: 24,
  orientation: 'upright',
  urgentRow: true,
  afterWord: 'stay',
  speakOn: 'everyTap',
  speakSentence: 'whole',
  touch: 'press',
  ignoreDoubleTaps: false,
  labels: 'both',
  fullColour: false,
  look: 'adult',
  volume: 1,
  speed: 1,
};
