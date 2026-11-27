export interface RemoteVersionInfo {
  version: string;
  builtAt?: string;
}

declare const __APP_VERSION__: string;

export const CURRENT_APP_VERSION: string =
  typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.0.0';

export async function checkForLiveUpdate(): Promise<{
  hasUpdate: boolean;
  latestVersion: string | null;
}> {
  try {
    const res = await fetch(`./version.json?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return { hasUpdate: false, latestVersion: null };
    const data = (await res.json()) as RemoteVersionInfo;
    if (data && data.version && data.version !== CURRENT_APP_VERSION) {
      return { hasUpdate: true, latestVersion: data.version };
    }
    return { hasUpdate: false, latestVersion: data?.version || CURRENT_APP_VERSION };
  } catch {
    return { hasUpdate: false, latestVersion: null };
  }
}

export async function applyLiveUpdateNow(): Promise<void> {
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update()));
    }
  } catch {
    // Ignore cache clear issues
  }
  window.location.reload();
}
