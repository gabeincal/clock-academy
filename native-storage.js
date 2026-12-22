'use strict';
/*
 * Saved progress, with a native backup in the iOS app.
 *
 * The app keeps learner profiles and settings in localStorage, which iOS may clear from an
 * app's web view when the device is short on space. In the native app every save is also
 * copied to a file (ClockStorage plugin in SceneDelegate.swift), which iOS keeps and includes
 * in iCloud/device backups. If the web storage turns up empty at launch, the backup is
 * copied back and the app reloads. On the website this file only wraps localStorage.
 *
 * Loaded before every other script so it sees the storage exactly as iOS left it.
 */
const SAVED_KEYS = [
  'clock-academy-journey-v1',
  'clock-academy-scores',
  'clock-academy-language',
  'clock-academy-welcome-music',
  'clock-academy-first-open',
];

const nativeBackup = (() => {
  const plugin = () =>
    window.Capacitor?.isNativePlatform?.() ? window.Capacitor?.Plugins?.ClockStorage : null;
  const readLocal = (key) => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  };
  // Snapshot before any other script can save: was the learner data there at launch?
  const missingAtLaunch = readLocal(SAVED_KEYS[0]) === null;
  let ready = false;

  function send(key, value) {
    const store = plugin();
    if (!store?.set) return;
    try {
      Promise.resolve(store.set({ key, value })).catch(() => {});
    } catch (e) {}
  }

  /**
   * Runs once at launch. Restores the backup if iOS cleared the web storage, otherwise
   * brings the backup up to date. Native saves are held back until this finishes, so an
   * empty start-up save can never overwrite a good backup.
   */
  async function sync(reload = () => location.reload()) {
    const store = plugin();
    if (!store?.getAll) return 'web';
    let values = {};
    try {
      values = (await store.getAll())?.values || {};
    } catch (e) {
      return 'error';
    }
    if (missingAtLaunch && typeof values[SAVED_KEYS[0]] === 'string') {
      let restored = true;
      for (const key of SAVED_KEYS)
        if (typeof values[key] === 'string')
          try {
            localStorage.setItem(key, values[key]);
            restored = restored && localStorage.getItem(key) === values[key];
          } catch (e) {
            restored = false;
          }
      // Only reload when the copy really landed, so a full or disabled storage can't loop.
      if (restored) {
        reload();
        return 'restored';
      }
    }
    ready = true;
    for (const key of SAVED_KEYS) {
      const local = readLocal(key);
      if (local !== (values[key] ?? null)) send(key, local);
    }
    return 'synced';
  }

  return { sync, send, isReady: () => ready };
})();

/** Saves a setting. Returns false if the browser refused (for example, storage full). */
function persist(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    return false;
  }
  if (nativeBackup.isReady()) nativeBackup.send(key, value);
  return true;
}

nativeBackup.sync();
