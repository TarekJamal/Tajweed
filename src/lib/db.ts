/**
 * قاعدة بيانات IndexedDB عبر Dexie
 * تُستخدم لتخزين تقدم المستخدم وإعداداته، والملفات الصوتية المخزنة، وتسجيلات المستخدم.
 * لا تُستدعى إلا في المتصفح.
 */
import Dexie, { type Table } from 'dexie';
import type { PersistStorage } from 'zustand/middleware';

export interface SettingRow {
  key: string;
  value: unknown;
}

export interface AudioRow {
  url: string;
  blob: Blob;
  size: number;
  cachedAt: number;
}

export interface RecordingRow {
  id?: number;
  surahId: string;
  ayahNumber: number;
  title: string;
  blob: Blob;
  duration: number;
  createdAt: number;
}

class TagweedDatabase extends Dexie {
  settings!: Table<SettingRow, string>;
  audio!: Table<AudioRow, string>;
  recordings!: Table<RecordingRow, number>;

  constructor() {
    super('tagweed');
    this.version(1).stores({
      settings: 'key',
      audio: 'url, cachedAt',
      recordings: '++id, surahId, createdAt',
    });
  }
}

let instance: TagweedDatabase | null = null;

export function getDB(): TagweedDatabase {
  if (!instance) instance = new TagweedDatabase();
  return instance;
}

/** مخزن Zustand المخصص: يقرأ ويكتب من IndexedDB. */
export const idbStorage: PersistStorage<unknown> = {
  getItem: async (name) => {
    if (typeof indexedDB === 'undefined') return null;
    const row = await getDB().settings.get(name);
    return (row?.value as never) ?? null;
  },
  setItem: async (name, value) => {
    if (typeof indexedDB === 'undefined') return;
    await getDB().settings.put({ key: name, value });
  },
  removeItem: async (name) => {
    if (typeof indexedDB === 'undefined') return;
    await getDB().settings.delete(name);
  },
};

/* ───────────────────────────── صوتيات مخزنة ───────────────────────────── */

export async function getCachedAudio(url: string): Promise<Blob | undefined> {
  try {
    return (await getDB().audio.get(url))?.blob;
  } catch {
    return undefined;
  }
}

export async function cacheAudio(url: string): Promise<Blob | undefined> {
  try {
    const cached = await getDB().audio.get(url);
    if (cached) return cached.blob;
    const response = await fetch(url);
    if (!response.ok) return undefined;
    const blob = await response.blob();
    await getDB().audio.put({ url, blob, size: blob.size, cachedAt: Date.now() });
    return blob;
  } catch {
    return undefined;
  }
}

/* ───────────────────────────── التسجيلات ───────────────────────────── */

export async function saveRecording(recording: Omit<RecordingRow, 'id'>): Promise<number> {
  return getDB().recordings.add(recording);
}

export async function listRecordings(): Promise<RecordingRow[]> {
  return getDB().recordings.orderBy('createdAt').reverse().toArray();
}

export async function deleteRecording(id: number): Promise<void> {
  await getDB().recordings.delete(id);
}

export async function getStorageUsage(): Promise<{ usage: number; quota: number } | null> {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) return null;
  const estimate = await navigator.storage.estimate();
  return { usage: estimate.usage ?? 0, quota: estimate.quota ?? 0 };
}
