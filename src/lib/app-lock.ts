import Storage from 'expo-sqlite/kv-store';
import * as LocalAuthentication from 'expo-local-authentication';

const RELOCK_AFTER_MS = 60_000;

/** The setting is kept in a small key-value store, apart from the money data, and is not exported. */
export const isLockOn = () => Storage.getItemSync('appLock') === 'on';
export const setLock = (on: boolean) => Storage.setItemSync('appLock', on ? 'on' : 'off');

/** Whether the phone itself has a PIN, pattern, fingerprint or face set up. */
export const phoneHasLock = async () =>
  (await LocalAuthentication.getEnrolledLevelAsync()) !== LocalAuthentication.SecurityLevel.NONE;

/** Asks for fingerprint or face, falling back to the phone's own PIN. */
export async function unlock() {
  // Removing the phone's lock already needs its PIN. Refusing here would shut the owner out for good.
  if (!(await phoneHasLock())) return true;
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Buka Dompehku',
    cancelLabel: 'Batal',
  });
  return result.success;
}

/** A clock that moved backwards also locks. */
export const shouldRelock = (leftAt: number, now: number) => now < leftAt || now - leftAt >= RELOCK_AFTER_MS;
