let audioCtx: AudioContext | null = null;
let activeCustomAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;

const DB_NAME = 'monarch_audio_db';
const STORE_NAME = 'sounds';
const CUSTOM_KEY = 'custom-alarm';
export const BUILTIN_ALARM_PATH = './audio/default-alarm.mpeg';

interface StoredSoundRecord {
  name: string;
  blob: Blob;
  volume: number;
}

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveCustomAlarmFile(file: File, volume = 0.85): Promise<void> {
  const db = await openAudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const record: StoredSoundRecord = {
      name: file.name,
      blob: file,
      volume,
    };
    store.put(record, CUSTOM_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getCustomAlarmInfo(): Promise<{ name: string; volume: number } | null> {
  try {
    const db = await openAudioDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(CUSTOM_KEY);
      req.onsuccess = () => {
        const rec = req.result as StoredSoundRecord | undefined;
        resolve(rec ? { name: rec.name, volume: rec.volume ?? 0.85 } : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function clearCustomAlarmFile(): Promise<void> {
  stopAlarmSound();
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(CUSTOM_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore errors
  }
}

export function stopAlarmSound(): void {
  if (activeCustomAudio) {
    activeCustomAudio.pause();
    activeCustomAudio.currentTime = 0;
    activeCustomAudio = null;
  }
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.02);
  } catch {
    // Ignore autoplay errors before user interaction
  }
}

function playDefaultSynth(kind: 'quest' | 'timer' | 'warning'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const patterns: Record<'quest' | 'timer' | 'warning', number[]> = {
    quest: [523.25, 659.25, 783.99, 1046.5],
    timer: [880, 659.25, 880, 1046.5],
    warning: [392, 349.23, 392, 349.23],
  };

  const notes = patterns[kind];
  const now = ctx.currentTime;

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'warning' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.14);

    gain.gain.setValueAtTime(0.001, now + idx * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.14 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.14);
    osc.stop(now + idx * 0.14 + 0.26);
  });
}

function playUrlAudio(src: string, volume: number, fallbackKind: 'quest' | 'timer' | 'warning', revokeAfter = false): void {
  stopAlarmSound();
  if (revokeAfter) activeObjectUrl = src;
  const audio = new Audio(src);
  audio.volume = Math.min(1, Math.max(0.1, volume));
  activeCustomAudio = audio;
  audio.onended = () => stopAlarmSound();
  audio.play().catch(() => {
    stopAlarmSound();
    playDefaultSynth(fallbackKind);
  });
}

export function playSystemAlert(kind: 'quest' | 'timer' | 'warning' = 'quest'): void {
  if (kind === 'warning') {
    playDefaultSynth('warning');
    return;
  }

  openAudioDb()
    .then(
      (db) =>
        new Promise<StoredSoundRecord | null>((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const req = tx.objectStore(STORE_NAME).get(CUSTOM_KEY);
          req.onsuccess = () => resolve((req.result as StoredSoundRecord) || null);
          req.onerror = () => resolve(null);
        })
    )
    .then((record) => {
      if (record && record.blob) {
        const url = URL.createObjectURL(record.blob);
        playUrlAudio(url, record.volume ?? 0.85, kind, true);
        return;
      }
      playUrlAudio(BUILTIN_ALARM_PATH, 0.9, kind, false);
    })
    .catch(() => {
      playUrlAudio(BUILTIN_ALARM_PATH, 0.9, kind, false);
    });
}

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  return Notification.requestPermission();
}

export function sendSystemNotification(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: './icon.svg',
        tag: 'monarch-system-alert',
      });
    } catch {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready
          .then((reg) =>
            reg.showNotification(title, {
              body,
              icon: './icon.svg',
              tag: 'monarch-system-alert',
            })
          )
          .catch(() => {});
      }
    }
  }
}
