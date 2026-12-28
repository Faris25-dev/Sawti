import * as SQLite from 'expo-sqlite';
import { migrateDatabase } from './migrations.ts';

export const databaseName = 'sawti.db';

let databasePromise: Promise<SQLite.SQLiteDatabase> | undefined;

export function getLocalDatabase(): Promise<SQLite.SQLiteDatabase> {
  databasePromise ??= openAndMigrate();
  return databasePromise;
}

async function openAndMigrate(): Promise<SQLite.SQLiteDatabase> {
  const database = await SQLite.openDatabaseAsync(databaseName);
  await migrateDatabase(database);
  return database;
}
