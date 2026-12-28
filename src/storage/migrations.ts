export interface MigrationDatabase {
  execAsync(source: string): Promise<void>;
  getFirstAsync<T>(source: string): Promise<T | null>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

export const currentDatabaseVersion = 2;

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
