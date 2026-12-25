import * as LocalAuthentication from 'expo-local-authentication';

import { isLockOn, setLock, shouldRelock, unlock } from './app-lock';

jest.mock('expo-sqlite/kv-store', () => {
  const values = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItemSync: (key: string) => values.get(key) ?? null,
      setItemSync: (key: string, value: string) => values.set(key, value),
    },
  };
});
jest.mock('expo-local-authentication', () => ({
  SecurityLevel: { NONE: 0, SECRET: 1 },
  getEnrolledLevelAsync: jest.fn(),
  authenticateAsync: jest.fn(),
}));
const phone = jest.mocked(LocalAuthentication);

test('the lock is off until switched on', () => {
  expect(isLockOn()).toBe(false);
  setLock(true);
  expect(isLockOn()).toBe(true);
  setLock(false);
  expect(isLockOn()).toBe(false);
});

test('unlocks only when the phone says so', async () => {
  phone.getEnrolledLevelAsync.mockResolvedValue(LocalAuthentication.SecurityLevel.SECRET);
  phone.authenticateAsync.mockResolvedValueOnce({ success: false, error: 'user_cancel' });
  expect(await unlock()).toBe(false);
  phone.authenticateAsync.mockResolvedValueOnce({ success: true });
  expect(await unlock()).toBe(true);
});

test('does not shut the owner out when the phone lock was removed', async () => {
  phone.getEnrolledLevelAsync.mockResolvedValue(LocalAuthentication.SecurityLevel.NONE);
  phone.authenticateAsync.mockClear();
  expect(await unlock()).toBe(true);
  expect(phone.authenticateAsync).not.toHaveBeenCalled();
});

test('locks again after a minute away', () => {
  expect(shouldRelock(1_000, 60_999)).toBe(false);
  expect(shouldRelock(1_000, 61_000)).toBe(true);
  expect(shouldRelock(1_000, 500)).toBe(true);
});
