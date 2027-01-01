export interface MigrationDatabase {
  execAsync(source: string): Promise<void>;
  getFirstAsync<T>(source: string): Promise<T | null>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

export const currentDatabaseVersion = 9;

// Version 2 stored a board size as a number of words.
const oldGridColumns = `CASE
  WHEN grid_size IN (2, 4) THEN 2
  WHEN grid_size = 6 THEN CASE orientation WHEN 'upright' THEN 2 ELSE 3 END
  WHEN grid_size = 12 THEN CASE orientation WHEN 'upright' THEN 3 ELSE 4 END
  WHEN grid_size = 16 THEN 4
  ELSE CASE orientation WHEN 'upright' THEN 4 ELSE 6 END END`;
const oldGridRows = `CASE
  WHEN grid_size = 2 THEN 1
  WHEN grid_size = 4 THEN 2
  WHEN grid_size = 6 THEN CASE orientation WHEN 'upright' THEN 3 ELSE 2 END
  WHEN grid_size = 12 THEN CASE orientation WHEN 'upright' THEN 4 ELSE 3 END
  WHEN grid_size = 16 THEN 4
  ELSE CASE orientation WHEN 'upright' THEN 6 ELSE 4 END END`;

export const migrationSql: Record<number, string> = {
  1: `
    CREATE TABLE profiles (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      dialect TEXT NOT NULL CHECK (dialect IN ('jo', 'sa', 'eg')),
      speaker TEXT NOT NULL CHECK (speaker IN ('masculine', 'feminine')),
      listener TEXT NOT NULL CHECK (listener IN ('man', 'woman', 'group')),
      layout_version INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE profile_settings (
      profile_id TEXT PRIMARY KEY NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      grid_size INTEGER NOT NULL CHECK (grid_size IN (2, 4, 6, 12, 16, 24)),
      orientation TEXT NOT NULL CHECK (orientation IN ('upright', 'sideways')),
      urgent_row INTEGER NOT NULL CHECK (urgent_row IN (0, 1)),
      after_word TEXT NOT NULL CHECK (after_word IN ('stay', 'return')),
      speak_on TEXT NOT NULL CHECK (speak_on IN ('everyTap', 'speakButton')),
      touch TEXT NOT NULL CHECK (touch IN ('press', 'hold', 'release')),
      ignore_double_taps INTEGER NOT NULL CHECK (ignore_double_taps IN (0, 1)),
      labels TEXT NOT NULL CHECK (labels IN ('both', 'picture', 'word')),
      full_colour INTEGER NOT NULL CHECK (full_colour IN (0, 1)),
      look TEXT NOT NULL CHECK (look IN ('child', 'adult')),
      volume REAL NOT NULL,
      speed REAL NOT NULL
    );

    CREATE TABLE user_changes (
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      symbol_id TEXT NOT NULL,
      text TEXT,
      image TEXT,
      audio TEXT,
      PRIMARY KEY (profile_id, symbol_id)
    );
  `,
  2: `
    CREATE TABLE board_layouts (
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      page_id TEXT NOT NULL,
      grid_size INTEGER NOT NULL CHECK (grid_size IN (2, 4, 6, 12, 16, 24)),
      orientation TEXT NOT NULL CHECK (orientation IN ('upright', 'sideways')),
      PRIMARY KEY (profile_id, page_id, grid_size, orientation)
    );

    CREATE TABLE placements (
      profile_id TEXT NOT NULL,
      page_id TEXT NOT NULL,
      grid_size INTEGER NOT NULL,
      orientation TEXT NOT NULL,
      symbol_id TEXT NOT NULL,
      row INTEGER NOT NULL CHECK (row > 0),
      column_number INTEGER NOT NULL CHECK (column_number > 0),
      hidden INTEGER NOT NULL CHECK (hidden IN (0, 1)),
      opens_page TEXT,
      PRIMARY KEY (profile_id, page_id, grid_size, orientation, symbol_id),
      UNIQUE (profile_id, page_id, grid_size, orientation, row, column_number),
      FOREIGN KEY (profile_id, page_id, grid_size, orientation)
        REFERENCES board_layouts(profile_id, page_id, grid_size, orientation)
        ON DELETE CASCADE
    );

    CREATE INDEX placements_by_position
      ON placements(profile_id, page_id, grid_size, orientation, row, column_number);

    INSERT INTO board_layouts (profile_id, page_id, grid_size, orientation)
      SELECT id, 'main', 2, 'upright' FROM profiles;
    INSERT INTO board_layouts (profile_id, page_id, grid_size, orientation)
      SELECT id, 'main', 2, 'sideways' FROM profiles;
    INSERT INTO board_layouts (profile_id, page_id, grid_size, orientation)
      SELECT id, 'main', 4, 'upright' FROM profiles;
    INSERT INTO board_layouts (profile_id, page_id, grid_size, orientation)
      SELECT id, 'main', 4, 'sideways' FROM profiles;
    INSERT INTO board_layouts (profile_id, page_id, grid_size, orientation)
      SELECT id, 'main', 6, 'upright' FROM profiles;
    INSERT INTO board_layouts (profile_id, page_id, grid_size, orientation)
      SELECT id, 'main', 6, 'sideways' FROM profiles;
    INSERT INTO board_layouts (profile_id, page_id, grid_size, orientation)
      SELECT id, 'main', 12, 'upright' FROM profiles;
    INSERT INTO board_layouts (profile_id, page_id, grid_size, orientation)
      SELECT id, 'main', 12, 'sideways' FROM profiles;
    INSERT INTO board_layouts (profile_id, page_id, grid_size, orientation)
      SELECT id, 'main', 16, 'upright' FROM profiles;
    INSERT INTO board_layouts (profile_id, page_id, grid_size, orientation)
      SELECT id, 'main', 16, 'sideways' FROM profiles;
    INSERT INTO board_layouts (profile_id, page_id, grid_size, orientation)
      SELECT id, 'main', 24, 'upright' FROM profiles;
    INSERT INTO board_layouts (profile_id, page_id, grid_size, orientation)
      SELECT id, 'main', 24, 'sideways' FROM profiles;
  `,
  // Boards by columns and rows, so custom sizes work (C5, W14). Also folders,
  // added words, quick phrases and device settings.
  3: `
    CREATE TABLE profile_settings_v3 (
      profile_id TEXT PRIMARY KEY NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      grid_columns INTEGER NOT NULL,
      grid_rows INTEGER NOT NULL,
      previous_columns INTEGER,
      previous_rows INTEGER,
      orientation TEXT NOT NULL,
      urgent_row INTEGER NOT NULL,
      folder_overflow TEXT NOT NULL,
      after_word TEXT NOT NULL,
      speak_on TEXT NOT NULL,
      touch TEXT NOT NULL,
      ignore_double_taps INTEGER NOT NULL,
      labels TEXT NOT NULL,
      full_colour INTEGER NOT NULL,
      look TEXT NOT NULL,
      volume REAL NOT NULL,
      speed REAL NOT NULL
    );

    INSERT INTO profile_settings_v3
      SELECT profile_id,
        ${oldGridColumns}, ${oldGridRows}, NULL, NULL,
        orientation, urgent_row, 'basic', after_word, speak_on, touch,
        ignore_double_taps, labels, full_colour, look, volume, speed
      FROM profile_settings;
    DROP TABLE profile_settings;
    ALTER TABLE profile_settings_v3 RENAME TO profile_settings;

    CREATE TABLE layouts (
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      page_id TEXT NOT NULL,
      grid_columns INTEGER NOT NULL CHECK (grid_columns > 0),
      grid_rows INTEGER NOT NULL CHECK (grid_rows > 0),
      orientation TEXT NOT NULL CHECK (orientation IN ('upright', 'sideways')),
      PRIMARY KEY (profile_id, page_id, grid_columns, grid_rows, orientation)
    );

    CREATE TABLE layout_words (
      profile_id TEXT NOT NULL,
      page_id TEXT NOT NULL,
      grid_columns INTEGER NOT NULL,
      grid_rows INTEGER NOT NULL,
      orientation TEXT NOT NULL,
      symbol_id TEXT NOT NULL,
      row INTEGER NOT NULL CHECK (row > 0),
      column_number INTEGER NOT NULL CHECK (column_number > 0),
      hidden INTEGER NOT NULL CHECK (hidden IN (0, 1)),
      -- NULL: the word's own page. '': page opening is off.
      opens_page TEXT,
      PRIMARY KEY (profile_id, page_id, grid_columns, grid_rows, orientation, symbol_id),
      UNIQUE (profile_id, page_id, grid_columns, grid_rows, orientation, row, column_number),
      FOREIGN KEY (profile_id, page_id, grid_columns, grid_rows, orientation)
        REFERENCES layouts(profile_id, page_id, grid_columns, grid_rows, orientation)
        ON DELETE CASCADE
    );

    -- Version 2 made an empty row for every size. Only sizes that hold words
    -- were ever set up, so the others get their starting layout instead.
    INSERT INTO layouts
      SELECT DISTINCT profile_id, page_id, ${oldGridColumns}, ${oldGridRows}, orientation
      FROM placements;
    INSERT INTO layout_words
      SELECT profile_id, page_id, ${oldGridColumns}, ${oldGridRows}, orientation,
        symbol_id,
        -- Version 2 drew size 2 sideways as 1 x 2. The rules say 2 x 1.
        CASE WHEN grid_size = 2 AND orientation = 'sideways' THEN column_number ELSE row END,
        CASE WHEN grid_size = 2 AND orientation = 'sideways' THEN row ELSE column_number END,
        hidden, opens_page
      FROM placements;
    DROP TABLE placements;
    DROP TABLE board_layouts;

    -- Changes to built-in folders, and folders an adult added.
    CREATE TABLE pages (
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      id TEXT NOT NULL,
      title TEXT,
      image TEXT,
      position INTEGER,
      hidden INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (profile_id, id)
    );

    CREATE TABLE page_words (
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      page_id TEXT NOT NULL,
      symbol_id TEXT NOT NULL,
      slot INTEGER NOT NULL CHECK (slot >= 0),
      hidden INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (profile_id, page_id, symbol_id),
      UNIQUE (profile_id, page_id, slot)
    );

    CREATE TABLE added_words (
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      id TEXT NOT NULL,
      type TEXT NOT NULL,
      image TEXT NOT NULL,
      wording TEXT NOT NULL,
      PRIMARY KEY (profile_id, id)
    );

    -- Changes to built-in quick phrases, and phrases someone added (B16).
    CREATE TABLE phrases (
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      id TEXT NOT NULL,
      text TEXT,
      image TEXT,
      audio TEXT,
      position INTEGER,
      hidden INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (profile_id, id)
    );

    CREATE TABLE app_state (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `,
  4: `
    ALTER TABLE profile_settings ADD COLUMN speak_after REAL NOT NULL DEFAULT 3;
  `,
  // The setting that version 4 added is gone.
  5: `
    ALTER TABLE profile_settings DROP COLUMN speak_after;
  `,
  // A page an adult made can open from a word only (S13). Starting words can
  // be taken off a built-in page (S3).
  6: `
    ALTER TABLE pages ADD COLUMN in_folder_row INTEGER NOT NULL DEFAULT 1;
    CREATE TABLE removed_page_words (
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      page_id TEXT NOT NULL,
      symbol_id TEXT NOT NULL,
      PRIMARY KEY (profile_id, page_id, symbol_id)
    );
  `,
  // How the speak button says a sentence (B18).
  7: `
    ALTER TABLE profile_settings ADD COLUMN speak_sentence TEXT NOT NULL DEFAULT 'whole';
  `,
  // Sounds made for words an adult wrote (B21). They can be made again, so they
  // are not part of a profile or its backup.
  8: `
    CREATE TABLE made_sounds (
      voice TEXT NOT NULL,
      text TEXT NOT NULL,
      file TEXT NOT NULL,
      PRIMARY KEY (voice, text)
    );
  `,
  // The look of one word's square, and of every square (D15).
  9: `
    ALTER TABLE user_changes ADD COLUMN style TEXT;
    ALTER TABLE profile_settings ADD COLUMN tile_style TEXT NOT NULL DEFAULT '{}';
  `,
};

export async function migrateDatabase(
  database: MigrationDatabase,
): Promise<void> {
  await database.execAsync('PRAGMA foreign_keys = ON');
  const result = await database.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version',
  );
  let version = result?.user_version ?? 0;

  if (version > currentDatabaseVersion) {
    throw new Error(
      `Database version ${version} is newer than supported version ${currentDatabaseVersion}.`,
    );
  }

  while (version < currentDatabaseVersion) {
    const nextVersion = version + 1;
    const sql = migrationSql[nextVersion];
    if (!sql) {
      throw new Error(`Missing database migration ${nextVersion}.`);
    }

    await database.withTransactionAsync(async () => {
      await database.execAsync(sql);
      await database.execAsync(`PRAGMA user_version = ${nextVersion}`);
    });
    version = nextVersion;
  }
}
