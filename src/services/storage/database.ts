/**
 * Local scan history persisted in SQLite (expo-sqlite). Survives app restarts and
 * never leaves the device.
 */
import * as SQLite from 'expo-sqlite';
import type { ImageSource, Prediction, QualityLevel, ScanRecord } from '@/types';

const DB_NAME = 'plantiq.db';
const SCHEMA_VERSION = 1;

interface ScanRow {
  id: string;
  image_uri: string;
  source: string;
  label_index: number;
  label_id: string;
  plant: string;
  condition: string;
  is_healthy: number;
  confidence: number;
  top_predictions: string;
  inference_ms: number;
  quality_level: string;
  created_at: number;
}

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  if (current >= SCHEMA_VERSION) return;
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS scans (
      id              TEXT PRIMARY KEY NOT NULL,
      image_uri       TEXT NOT NULL,
      source          TEXT NOT NULL,
      label_index     INTEGER NOT NULL,
      label_id        TEXT NOT NULL,
      plant           TEXT NOT NULL,
      condition       TEXT NOT NULL,
      is_healthy      INTEGER NOT NULL,
      confidence      REAL NOT NULL,
      top_predictions TEXT NOT NULL,
      inference_ms    REAL NOT NULL,
      quality_level   TEXT NOT NULL,
      created_at      INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_scans_created_at ON scans (created_at DESC);
    PRAGMA user_version = ${SCHEMA_VERSION};
  `);
}

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME).then(async (db) => {
      await migrate(db);
      return db;
    });
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

const fromRow = (r: ScanRow): ScanRecord => ({
  id: r.id,
  imageUri: r.image_uri,
  source: r.source as ImageSource,
  labelIndex: r.label_index,
  labelId: r.label_id,
  plant: r.plant,
  condition: r.condition,
  isHealthy: r.is_healthy === 1,
  confidence: r.confidence,
  topPredictions: JSON.parse(r.top_predictions) as Prediction[],
  inferenceMs: r.inference_ms,
  qualityLevel: r.quality_level as QualityLevel,
  createdAt: r.created_at,
});

export async function insertScan(s: ScanRecord): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO scans (id, image_uri, source, label_index, label_id, plant, condition, is_healthy,
                        confidence, top_predictions, inference_ms, quality_level, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    s.id,
    s.imageUri,
    s.source,
    s.labelIndex,
    s.labelId,
    s.plant,
    s.condition,
    s.isHealthy ? 1 : 0,
    s.confidence,
    JSON.stringify(s.topPredictions),
    s.inferenceMs,
    s.qualityLevel,
    s.createdAt,
  );
}

export async function getAllScans(): Promise<ScanRecord[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<ScanRow>('SELECT * FROM scans ORDER BY created_at DESC');
  return rows.map(fromRow);
}

export async function getScan(id: string): Promise<ScanRecord | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<ScanRow>('SELECT * FROM scans WHERE id = ?', id);
  return row ? fromRow(row) : null;
}

export async function deleteScan(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM scans WHERE id = ?', id);
}

export async function deleteAllScans(): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM scans');
}
