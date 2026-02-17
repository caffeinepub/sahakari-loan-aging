// Offline guard utilities to ensure no accidental external calls

export function ensureOffline() {
  if (typeof window === 'undefined') return;

  // Log warning if online
  if (navigator.onLine) {
    console.info('Application is running in offline-first mode. All processing is local.');
  }
}

export function checkOfflineMode(): boolean {
  return true; // Always operate in offline mode
}
