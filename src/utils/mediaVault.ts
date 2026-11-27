// IndexedDB vault for 2-day physique progress photos and offline workout/focus music tracks

const MEDIA_DB_NAME = 'monarch_media_db';
const MEDIA_DB_VERSION = 1;
const PHOTO_STORE = 'photos';
const TRACK_STORE = 'tracks';

export interface ProgressPhotoRecord {
  id: string;
  dayNum: number;
  dateKey: string;
  note: string;
  blob: Blob;
  createdAt: number;
}

export interface MusicTrackRecord {
  id: string;
  name: string;
  mimeType: string;
  blob: Blob;
  addedAt: number;
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(MEDIA_DB_NAME, MEDIA_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(PHOTO_STORE)) {
        db.createObjectStore(PHOTO_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(TRACK_STORE)) {
        db.createObjectStore(TRACK_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open media DB'));
  });
}

async function compressImageToJpegBlob(file: File, maxWidth = 1080, quality = 0.82): Promise<Blob> {
  if (typeof createImageBitmap === 'undefined' && typeof Image === 'undefined') {
    return file;
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Invalid image file'));
      el.src = objectUrl;
    });

    const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, width, height);

    const compressed = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/jpeg', quality);
    });
    return compressed ?? file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function saveProgressPhoto(
  file: File,
  dayNum: number,
  dateKey: string,
  note = ''
): Promise<ProgressPhotoRecord> {
  const blob = await compressImageToJpegBlob(file);
  const record: ProgressPhotoRecord = {
    id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    dayNum,
    dateKey,
    note: note.trim(),
    blob,
    createdAt: Date.now(),
  };

  const db = await openMediaDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to save photo'));
    });
  } finally {
    db.close();
  }
  return record;
}

export async function listProgressPhotos(): Promise<ProgressPhotoRecord[]> {
  const db = await openMediaDb();
  try {
    const items = await new Promise<ProgressPhotoRecord[]>((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readonly');
      const req = tx.objectStore(PHOTO_STORE).getAll();
      req.onsuccess = () => resolve((req.result as ProgressPhotoRecord[]) ?? []);
      req.onerror = () => reject(req.error ?? new Error('Failed to read photos'));
    });
    return items.sort((a, b) => b.createdAt - a.createdAt);
  } finally {
    db.close();
  }
}

export async function deleteProgressPhoto(id: string): Promise<void> {
  const db = await openMediaDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE, 'readwrite');
      tx.objectStore(PHOTO_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete photo'));
    });
  } finally {
    db.close();
  }
}

export function daysBetweenDateKeys(olderKey: string, newerKey: string): number {
  const a = new Date(`${olderKey}T00:00:00`).getTime();
  const b = new Date(`${newerKey}T00:00:00`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return 999;
  return Math.floor((b - a) / 86400000);
}

export function isPhotoDue(lastPhotoDateKey: string | null | undefined, todayKey: string): boolean {
  if (!lastPhotoDateKey) return true;
  return daysBetweenDateKeys(lastPhotoDateKey, todayKey) >= 2;
}

export async function saveMusicTrack(file: File): Promise<MusicTrackRecord> {
  const cleanName = file.name.replace(/\.[^/.]+$/, '').trim() || 'Focus Track';
  const record: MusicTrackRecord = {
    id: `track-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: cleanName,
    mimeType: file.type || 'audio/mpeg',
    blob: file,
    addedAt: Date.now(),
  };

  const db = await openMediaDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(TRACK_STORE, 'readwrite');
      tx.objectStore(TRACK_STORE).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to save audio track'));
    });
  } finally {
    db.close();
  }
  return record;
}

export async function listMusicTracks(): Promise<MusicTrackRecord[]> {
  const db = await openMediaDb();
  try {
    const items = await new Promise<MusicTrackRecord[]>((resolve, reject) => {
      const tx = db.transaction(TRACK_STORE, 'readonly');
      const req = tx.objectStore(TRACK_STORE).getAll();
      req.onsuccess = () => resolve((req.result as MusicTrackRecord[]) ?? []);
      req.onerror = () => reject(req.error ?? new Error('Failed to read tracks'));
    });
    return items.sort((a, b) => a.addedAt - b.addedAt);
  } finally {
    db.close();
  }
}

export async function deleteMusicTrack(id: string): Promise<void> {
  const db = await openMediaDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(TRACK_STORE, 'readwrite');
      tx.objectStore(TRACK_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete track'));
    });
  } finally {
    db.close();
  }
}
