import type { GridSize } from '../data/boardSizes.ts';

export type Dialect = 'jo' | 'sa' | 'eg';
export type Orientation = 'upright' | 'sideways';
export type Speaker = 'masculine' | 'feminine';
export type Listener = 'man' | 'woman' | 'group';

export type Profile = {
  id: string;
  name: string;
  dialect: Dialect;
  speaker: Speaker;
  listener: Listener;
  layoutVersion: number;
};

export type ProfileSettings = {
  gridSize: GridSize;
  orientation: Orientation;
  urgentRow: boolean;
  afterWord: 'stay' | 'return';
  speakOn: 'everyTap' | 'speakButton';
  touch: 'press' | 'hold' | 'release';
  ignoreDoubleTaps: boolean;
  labels: 'both' | 'picture' | 'word';
  fullColour: boolean;
  look: 'child' | 'adult';
  volume: number;
  speed: number;
};

export type UserWordChange = {
  text?: string;
  image?: string;
  audio?: string;
};

export type BoardPlacement = {
  symbolId: string;
  row: number;
  column: number;
  hidden: boolean;
  opensPage?: string;
};

export type BoardLayout = {
  profileId: string;
  pageId: string;
  gridSize: GridSize;
  orientation: Orientation;
  placements: BoardPlacement[];
};

export type ProfileRecord = {
  profile: Profile;
  settings: ProfileSettings;
};
