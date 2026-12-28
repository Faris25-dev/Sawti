import { DatabaseSync } from 'node:sqlite';

export class SqliteTestDatabase {
  constructor(path) {
    this.database = new DatabaseSync(path);
  }

  async execAsync(source) {
    this.database.exec(source);
  }

  async runAsync(source, ...parameters) {
    const result = this.database.prepare(source).run(...parameters);
    return { changes: Number(result.changes) };
  }

  async getFirstAsync(source, ...parameters) {
    return this.database.prepare(source).get(...parameters) ?? null;
  }

  async getAllAsync(source, ...parameters) {
    return this.database.prepare(source).all(...parameters);
  }

  async withTransactionAsync(task) {
    this.database.exec('BEGIN');
    try {
      await task();
      this.database.exec('COMMIT');
    } catch (error) {
      this.database.exec('ROLLBACK');
      throw error;
    }
  }

  close() {
    if (this.isClosed) return;
    this.database.close();
    this.isClosed = true;
  }
}
