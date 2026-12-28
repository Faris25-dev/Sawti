import {
  boardSizes,
  getBoardDimensions,
  gridSizes,
  type GridSize,
} from '../data/boardSizes.ts';
import { defaultProfileSettings } from '../data/defaultProfileSettings.ts';
import type {
  BoardLayout,
  BoardPlacement,
  Orientation,
  Profile,
  ProfileRecord,
  ProfileSettings,
  UserWordChange,
} from '../domain/preferences.ts';

export type SqlValue = string | number | null | Uint8Array;

export interface LocalDatabase {
  execAsync(source: string): Promise<void>;
  runAsync(
    source: string,
    ...parameters: SqlValue[]
  ): Promise<{ changes: number }>;
  getFirstAsync<T>(
    source: string,
    ...parameters: SqlValue[]
  ): Promise<T | null>;
  getAllAsync<T>(source: string, ...parameters: SqlValue[]): Promise<T[]>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

type ProfileRow = {
  id: string;
  name: string;
  dialect: Profile['dialect'];
  speaker: Profile['speaker'];
  listener: Profile['listener'];
  layout_version: number;
};

type SettingsRow = {
  grid_size: number;
  orientation: string;
  urgent_row: number;
  after_word: string;
  speak_on: string;
  touch: string;
  ignore_double_taps: number;
  labels: string;
  full_colour: number;
  look: string;
  volume: number;
  speed: number;
};

type PlacementRow = {
  symbol_id: string;
  row: number;
  column_number: number;
  hidden: number;
  opens_page: string | null;
};

type UserChangeRow = {
  symbol_id: string;
  text: string | null;
  image: string | null;
  audio: string | null;
};

export class ProfileStore {
  private readonly database: LocalDatabase;

  constructor(database: LocalDatabase) {
    this.database = database;
  }

  async createProfile(
    profile: Profile,
    settings: ProfileSettings = defaultProfileSettings,
  ): Promise<void> {
    validateProfile(profile);
    validateSettings(settings);

    await this.database.withTransactionAsync(async () => {
      await this.database.runAsync(
        `INSERT INTO profiles (id, name, dialect, speaker, listener, layout_version)
         VALUES (?, ?, ?, ?, ?, ?)`,
        profile.id,
        profile.name,
        profile.dialect,
        profile.speaker,
        profile.listener,
        profile.layoutVersion,
      );
      await this.writeSettings(profile.id, settings);
      await this.ensureLayoutVariants(profile.id, 'main');
    });
  }

  async getProfile(profileId: string): Promise<ProfileRecord | null> {
    const profile = await this.database.getFirstAsync<ProfileRow>(
      `SELECT id, name, dialect, speaker, listener, layout_version
       FROM profiles WHERE id = ?`,
      profileId,
    );
    if (!profile) return null;

    const settings = await this.database.getFirstAsync<SettingsRow>(
      `SELECT grid_size, orientation, urgent_row, after_word, speak_on, touch,
              ignore_double_taps, labels, full_colour, look, volume, speed
       FROM profile_settings WHERE profile_id = ?`,
      profileId,
    );

    return {
      profile: {
        id: profile.id,
        name: profile.name,
        dialect: profile.dialect,
        speaker: profile.speaker,
        listener: profile.listener,
        layoutVersion: profile.layout_version,
      },
      settings: settings ? decodeSettings(settings) : { ...defaultProfileSettings },
    };
  }

  async updateProfile(profile: Profile): Promise<void> {
    validateProfile(profile);
    const result = await this.database.runAsync(
      `UPDATE profiles
       SET name = ?, dialect = ?, speaker = ?, listener = ?, layout_version = ?
       WHERE id = ?`,
      profile.name,
      profile.dialect,
      profile.speaker,
      profile.listener,
      profile.layoutVersion,
      profile.id,
    );
    if (result.changes === 0) {
      throw new Error(`Profile ${profile.id} does not exist.`);
    }
  }

  async saveProfileSettings(
    profileId: string,
    settings: ProfileSettings,
  ): Promise<void> {
    validateSettings(settings);
    await this.database.withTransactionAsync(async () => {
      const result = await this.database.runAsync(
        `UPDATE profile_settings
         SET grid_size = ?, orientation = ?, urgent_row = ?, after_word = ?,
             speak_on = ?, touch = ?, ignore_double_taps = ?, labels = ?,
             full_colour = ?, look = ?, volume = ?, speed = ?
         WHERE profile_id = ?`,
        settings.gridSize,
        settings.orientation,
        boolToInteger(settings.urgentRow),
        settings.afterWord,
        settings.speakOn,
        settings.touch,
        boolToInteger(settings.ignoreDoubleTaps),
        settings.labels,
        boolToInteger(settings.fullColour),
        settings.look,
        settings.volume,
        settings.speed,
        profileId,
      );
      if (result.changes === 0) {
        throw new Error(`Profile ${profileId} does not have saved settings.`);
      }
    });
  }

  async saveBoardLayout(
    profileId: string,
    pageId: string,
    gridSize: GridSize,
    orientation: Orientation,
    placements: BoardPlacement[],
  ): Promise<void> {
    validateLayout(profileId, pageId, gridSize, orientation, placements);

    await this.database.withTransactionAsync(async () => {
      await this.database.runAsync(
        `INSERT OR IGNORE INTO board_layouts
          (profile_id, page_id, grid_size, orientation)
         VALUES (?, ?, ?, ?)`,
        profileId,
        pageId,
        gridSize,
        orientation,
      );
      await this.database.runAsync(
        `DELETE FROM placements
         WHERE profile_id = ? AND page_id = ? AND grid_size = ? AND orientation = ?`,
        profileId,
        pageId,
        gridSize,
        orientation,
      );

      for (const placement of placements) {
        await this.database.runAsync(
          `INSERT INTO placements
            (profile_id, page_id, grid_size, orientation, symbol_id, row,
             column_number, hidden, opens_page)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          profileId,
          pageId,
          gridSize,
          orientation,
          placement.symbolId,
          placement.row,
          placement.column,
          boolToInteger(placement.hidden),
          placement.opensPage ?? null,
        );
      }
    });
  }

  async getBoardLayout(
    profileId: string,
    pageId: string,
    gridSize: GridSize,
    orientation: Orientation,
  ): Promise<BoardLayout | null> {
    const layout = await this.database.getFirstAsync<{ profile_id: string }>(
      `SELECT profile_id FROM board_layouts
       WHERE profile_id = ? AND page_id = ? AND grid_size = ? AND orientation = ?`,
      profileId,
      pageId,
      gridSize,
      orientation,
    );
    if (!layout) return null;

    const rows = await this.database.getAllAsync<PlacementRow>(
      `SELECT symbol_id, row, column_number, hidden, opens_page
       FROM placements
       WHERE profile_id = ? AND page_id = ? AND grid_size = ? AND orientation = ?
       ORDER BY row, column_number`,
      profileId,
      pageId,
      gridSize,
      orientation,
    );

    return {
      profileId,
      pageId,
      gridSize,
      orientation,
      placements: rows.map((row) => ({
        symbolId: row.symbol_id,
        row: row.row,
        column: row.column_number,
        hidden: row.hidden === 1,
        ...(row.opens_page === null ? {} : { opensPage: row.opens_page }),
      })),
    };
  }

  async saveWordChange(
    profileId: string,
    symbolId: string,
    change: UserWordChange,
  ): Promise<void> {
    if (!profileId || !symbolId) {
      throw new Error('A profile ID and symbol ID are required.');
    }

    await this.database.runAsync(
      `INSERT INTO user_changes (profile_id, symbol_id, text, image, audio)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (profile_id, symbol_id) DO UPDATE SET
         text = COALESCE(excluded.text, user_changes.text),
         image = COALESCE(excluded.image, user_changes.image),
         audio = COALESCE(excluded.audio, user_changes.audio)`,
      profileId,
      symbolId,
      change.text ?? null,
      change.image ?? null,
      change.audio ?? null,
    );
  }

  async getWordChange(
    profileId: string,
    symbolId: string,
  ): Promise<UserWordChange | null> {
    const row = await this.database.getFirstAsync<UserChangeRow>(
      `SELECT text, image, audio FROM user_changes
       WHERE profile_id = ? AND symbol_id = ?`,
      profileId,
      symbolId,
    );
    if (!row) return null;

    return {
      ...(row.text === null ? {} : { text: row.text }),
      ...(row.image === null ? {} : { image: row.image }),
      ...(row.audio === null ? {} : { audio: row.audio }),
    };
  }

  async getWordChanges(
    profileId: string,
  ): Promise<Map<string, UserWordChange>> {
    const rows = await this.database.getAllAsync<UserChangeRow>(
      `SELECT symbol_id, text, image, audio FROM user_changes
       WHERE profile_id = ?`,
      profileId,
    );
    const changes = new Map<string, UserWordChange>();
    for (const row of rows) {
      changes.set(row.symbol_id, {
        ...(row.text === null ? {} : { text: row.text }),
        ...(row.image === null ? {} : { image: row.image }),
        ...(row.audio === null ? {} : { audio: row.audio }),
      });
    }
    return changes;
  }

  private async writeSettings(
    profileId: string,
    settings: ProfileSettings,
  ): Promise<void> {
    await this.database.runAsync(
      `INSERT INTO profile_settings
        (profile_id, grid_size, orientation, urgent_row, after_word, speak_on,
         touch, ignore_double_taps, labels, full_colour, look, volume, speed)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      profileId,
      settings.gridSize,
      settings.orientation,
      boolToInteger(settings.urgentRow),
      settings.afterWord,
      settings.speakOn,
      settings.touch,
      boolToInteger(settings.ignoreDoubleTaps),
      settings.labels,
      boolToInteger(settings.fullColour),
      settings.look,
      settings.volume,
      settings.speed,
    );
  }

  private async ensureLayoutVariants(
    profileId: string,
    pageId: string,
  ): Promise<void> {
    for (const gridSize of gridSizes) {
      for (const orientation of ['upright', 'sideways'] as const) {
        await this.database.runAsync(
          `INSERT OR IGNORE INTO board_layouts
            (profile_id, page_id, grid_size, orientation)
           VALUES (?, ?, ?, ?)`,
          profileId,
          pageId,
          gridSize,
          orientation,
        );
      }
    }
  }
}

function boolToInteger(value: boolean): number {
  return value ? 1 : 0;
}

function validateProfile(profile: Profile): void {
  if (!profile.id.trim() || !profile.name.trim()) {
    throw new Error('Profile ID and name cannot be empty.');
  }
}

function validateSettings(settings: ProfileSettings): void {
  if (!gridSizes.includes(settings.gridSize)) {
    throw new Error(`Unsupported board size: ${settings.gridSize}.`);
  }
  if (!isOrientation(settings.orientation)) {
    throw new Error(`Unsupported orientation: ${settings.orientation}.`);
  }
  if (
    !Number.isFinite(settings.volume) ||
    settings.volume < 0 ||
    settings.volume > 1 ||
    !Number.isFinite(settings.speed) ||
    settings.speed <= 0
  ) {
    throw new Error('Volume and speed settings are outside their valid range.');
  }
}

function validateLayout(
  profileId: string,
  pageId: string,
  gridSize: GridSize,
  orientation: Orientation,
  placements: BoardPlacement[],
): void {
  if (!profileId.trim() || !pageId.trim()) {
    throw new Error('Profile ID and page ID cannot be empty.');
  }
  if (!gridSizes.includes(gridSize) || !isOrientation(orientation)) {
    throw new Error('Unsupported board size or orientation.');
  }

  const dimensions = getBoardDimensions(gridSize, orientation);
  const symbols = new Set<string>();
  const positions = new Set<string>();

  for (const placement of placements) {
    if (!placement.symbolId.trim() || symbols.has(placement.symbolId)) {
      throw new Error('Each layout needs unique, non-empty symbol IDs.');
    }
    if (
      !Number.isInteger(placement.row) ||
      !Number.isInteger(placement.column) ||
      placement.row < 1 ||
      placement.row > dimensions.rows ||
      placement.column < 1 ||
      placement.column > dimensions.columns
    ) {
      throw new Error('A word position is outside this board size.');
    }
    const positionKey = `${placement.row}:${placement.column}`;
    if (positions.has(positionKey)) {
      throw new Error('Two words cannot occupy the same board position.');
    }
    symbols.add(placement.symbolId);
    positions.add(positionKey);
  }
}

function decodeSettings(row: SettingsRow): ProfileSettings {
  return {
    gridSize: isGridSize(row.grid_size)
      ? row.grid_size
      : defaultProfileSettings.gridSize,
    orientation: isOrientation(row.orientation)
      ? row.orientation
      : defaultProfileSettings.orientation,
    urgentRow: integerToBoolean(row.urgent_row, defaultProfileSettings.urgentRow),
    afterWord: isOneOf(row.after_word, ['stay', 'return'])
      ? row.after_word
      : defaultProfileSettings.afterWord,
    speakOn: isOneOf(row.speak_on, ['everyTap', 'speakButton'])
      ? row.speak_on
      : defaultProfileSettings.speakOn,
    touch: isOneOf(row.touch, ['press', 'hold', 'release'])
      ? row.touch
      : defaultProfileSettings.touch,
    ignoreDoubleTaps: integerToBoolean(
      row.ignore_double_taps,
      defaultProfileSettings.ignoreDoubleTaps,
    ),
    labels: isOneOf(row.labels, ['both', 'picture', 'word'])
      ? row.labels
      : defaultProfileSettings.labels,
    fullColour: integerToBoolean(
      row.full_colour,
      defaultProfileSettings.fullColour,
    ),
    look: isOneOf(row.look, ['child', 'adult'])
      ? row.look
      : defaultProfileSettings.look,
    volume: isValidVolume(row.volume)
      ? row.volume
      : defaultProfileSettings.volume,
    speed: isValidSpeed(row.speed)
      ? row.speed
      : defaultProfileSettings.speed,
  };
}

function isGridSize(value: number): value is GridSize {
  return value in boardSizes;
}

function isOrientation(value: string): value is Orientation {
  return value === 'upright' || value === 'sideways';
}

function isOneOf<const Values extends readonly string[]>(
  value: string,
  values: Values,
): value is Values[number] {
  return values.includes(value);
}

function integerToBoolean(value: number, fallback: boolean): boolean {
  return value === 0 ? false : value === 1 ? true : fallback;
}

function isValidVolume(value: number): boolean {
  return Number.isFinite(value) && value >= 0 && value <= 1;
}

function isValidSpeed(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}
