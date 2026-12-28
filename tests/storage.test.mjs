import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { defaultProfileSettings } from '../src/data/defaultProfileSettings.ts';
import { currentDatabaseVersion, migrateDatabase } from '../src/storage/migrations.ts';
import { ProfileStore } from '../src/storage/profileStore.ts';
import { SqliteTestDatabase } from './sqliteTestDatabase.mjs';

const profile = {
  id: 'profile-1',
  name: 'Test profile',
  dialect: 'jo',
  speaker: 'feminine',
  listener: 'group',
  layoutVersion: 1,
};

async function withDatabase(run) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'sawti-storage-'));
  const databasePath = path.join(directory, 'sawti.db');
  let database;
  try {
    database = new SqliteTestDatabase(databasePath);
    await run(database, databasePath);
  } finally {
    database?.close();
    await rm(directory, { recursive: true, force: true });
  }
}

test('a clean install applies every migration and creates all board variants', async () => {
  await withDatabase(async (database) => {
    await migrateDatabase(database);
    const version = await database.getFirstAsync('PRAGMA user_version');

    assert.equal(version.user_version, currentDatabaseVersion);
    await new ProfileStore(database).createProfile(profile);
    const layouts = await database.getAllAsync(
      `SELECT grid_size, orientation FROM board_layouts
       WHERE profile_id = ? AND page_id = 'main'`,
      profile.id,
    );
    assert.equal(layouts.length, 12);
  });
});

test('upgrading existing profile data preserves settings and word edits', async () => {
  await withDatabase(async (database) => {
    await database.execAsync('PRAGMA foreign_keys = ON');
    const { migrationSql } = await import('../src/storage/migrations.ts');
    await database.execAsync(migrationSql[1]);
    await database.execAsync('PRAGMA user_version = 1');
    await database.runAsync(
      `INSERT INTO profiles (id, name, dialect, speaker, listener, layout_version)
       VALUES (?, ?, ?, ?, ?, ?)`,
      profile.id,
      profile.name,
      profile.dialect,
      profile.speaker,
      profile.listener,
      profile.layoutVersion,
    );
    await database.runAsync(
      `INSERT INTO profile_settings
        (profile_id, grid_size, orientation, urgent_row, after_word, speak_on,
         touch, ignore_double_taps, labels, full_colour, look, volume, speed)
       VALUES (?, 16, 'sideways', 1, 'return', 'speakButton', 'hold', 1,
               'word', 1, 'child', 0.7, 1.2)`,
      profile.id,
    );
    await database.runAsync(
      `INSERT INTO user_changes (profile_id, symbol_id, text, image, audio)
       VALUES (?, 'water', 'ميّة من عندي', 'local-image.png', NULL)`,
      profile.id,
    );

    await migrateDatabase(database);
    const store = new ProfileStore(database);
    const savedProfile = await store.getProfile(profile.id);
    const edit = await store.getWordChange(profile.id, 'water');
    const layoutCount = await database.getFirstAsync(
      `SELECT COUNT(*) AS count FROM board_layouts WHERE profile_id = ?`,
      profile.id,
    );

    assert.deepEqual(savedProfile?.settings, {
      ...defaultProfileSettings,
      gridSize: 16,
      orientation: 'sideways',
      urgentRow: true,
      afterWord: 'return',
      speakOn: 'speakButton',
      touch: 'hold',
      ignoreDoubleTaps: true,
      labels: 'word',
      fullColour: true,
      look: 'child',
      volume: 0.7,
      speed: 1.2,
    });
    assert.deepEqual(edit, {
      text: 'ميّة من عندي',
      image: 'local-image.png',
    });
    assert.equal(layoutCount.count, 12);
  });
});

test('profile settings, each layout variant, and edits survive closing and reopening', async () => {
  await withDatabase(async (firstConnection, databasePath) => {
    await migrateDatabase(firstConnection);
    const store = new ProfileStore(firstConnection);
    await store.createProfile(profile);
    const updatedProfile = {
      ...profile,
      name: 'Updated test profile',
      dialect: 'sa',
      speaker: 'masculine',
      listener: 'woman',
    };
    await store.updateProfile(updatedProfile);

    const settings = {
      ...defaultProfileSettings,
      gridSize: 12,
      orientation: 'sideways',
      labels: 'picture',
      volume: 0.65,
      speed: 1.15,
    };
    await store.saveProfileSettings(profile.id, settings);
    await store.saveWordChange(profile.id, 'water', {
      text: 'ميّ',
      image: 'saved-photo.jpg',
      audio: 'saved-audio.m4a',
    });
    await store.saveWordChange(profile.id, 'water', { text: 'ميّة محفوظة' });
    for (const gridSize of [2, 4, 6, 12, 16, 24]) {
      for (const orientation of ['upright', 'sideways']) {
        await store.saveBoardLayout(
          profile.id,
          'main',
          gridSize,
          orientation,
          [
            {
              symbolId: `saved-${gridSize}-${orientation}`,
              row: 1,
              column: 1,
              hidden: gridSize === 6,
            },
          ],
        );
      }
    }
    await store.saveBoardLayout(profile.id, 'main', 24, 'upright', [
      { symbolId: 'i', row: 1, column: 1, hidden: false },
      { symbolId: 'no', row: 6, column: 1, hidden: true },
    ]);
    await store.saveBoardLayout(profile.id, 'main', 6, 'sideways', [
      { symbolId: 'want', row: 1, column: 1, hidden: false },
      { symbolId: 'more', row: 2, column: 1, hidden: false },
    ]);

    firstConnection.close();
    const reopened = new SqliteTestDatabase(databasePath);
    try {
      await migrateDatabase(reopened);
      const reopenedStore = new ProfileStore(reopened);
      assert.deepEqual(
        (await reopenedStore.getProfile(profile.id))?.profile,
        updatedProfile,
      );
      assert.deepEqual(
        (await reopenedStore.getProfile(profile.id))?.settings,
        settings,
      );
      const allVariants = await reopened.getAllAsync(
        `SELECT grid_size, orientation FROM board_layouts
         WHERE profile_id = ? AND page_id = 'main'`,
        profile.id,
      );
      assert.equal(allVariants.length, 12);
      for (const gridSize of [2, 4, 6, 12, 16, 24]) {
        for (const orientation of ['upright', 'sideways']) {
          const savedLayout = await reopenedStore.getBoardLayout(
            profile.id,
            'main',
            gridSize,
            orientation,
          );
          assert.ok(savedLayout);
          assert.equal(
            savedLayout.placements[0]?.symbolId,
            gridSize === 24 && orientation === 'upright'
              ? 'i'
              : gridSize === 6 && orientation === 'sideways'
                ? 'want'
                : `saved-${gridSize}-${orientation}`,
          );
        }
      }
      assert.deepEqual(
        await reopenedStore.getBoardLayout(profile.id, 'main', 24, 'upright'),
        {
          profileId: profile.id,
          pageId: 'main',
          gridSize: 24,
          orientation: 'upright',
          placements: [
            { symbolId: 'i', row: 1, column: 1, hidden: false },
            { symbolId: 'no', row: 6, column: 1, hidden: true },
          ],
        },
      );
      assert.deepEqual(
        await reopenedStore.getBoardLayout(profile.id, 'main', 6, 'sideways'),
        {
          profileId: profile.id,
          pageId: 'main',
          gridSize: 6,
          orientation: 'sideways',
          placements: [
            { symbolId: 'want', row: 1, column: 1, hidden: false },
            { symbolId: 'more', row: 2, column: 1, hidden: false },
          ],
        },
      );
      assert.deepEqual(await reopenedStore.getWordChange(profile.id, 'water'), {
        text: 'ميّة محفوظة',
        image: 'saved-photo.jpg',
        audio: 'saved-audio.m4a',
      });
      assert.deepEqual(
        [...(await reopenedStore.getWordChanges(profile.id)).entries()],
        [
          [
            'water',
            {
              text: 'ميّة محفوظة',
              image: 'saved-photo.jpg',
              audio: 'saved-audio.m4a',
            },
          ],
        ],
      );
    } finally {
      reopened.close();
    }
  });
});

test('layout validation rejects out-of-bounds and colliding word positions', async () => {
  await withDatabase(async (database) => {
    await migrateDatabase(database);
    const store = new ProfileStore(database);
    await store.createProfile(profile);

    await assert.rejects(
      store.saveBoardLayout(profile.id, 'main', 2, 'upright', [
        { symbolId: 'i', row: 2, column: 1, hidden: false },
      ]),
      /outside this board size/,
    );
    await assert.rejects(
      store.saveBoardLayout(profile.id, 'main', 4, 'upright', [
        { symbolId: 'i', row: 1, column: 1, hidden: false },
        { symbolId: 'you', row: 1, column: 1, hidden: false },
      ]),
      /same board position/,
    );
  });
});

test('a database from a newer app version is not modified', async () => {
  await withDatabase(async (database) => {
    await database.execAsync('PRAGMA user_version = 99');
    await assert.rejects(migrateDatabase(database), /newer than supported/);
    const version = await database.getFirstAsync('PRAGMA user_version');
    assert.equal(version.user_version, 99);
  });
});
