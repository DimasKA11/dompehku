import * as Notifications from 'expo-notifications';

import { getReminder, setReminder } from './reminder';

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
jest.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 5 },
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  setNotificationChannelAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
}));
const phone = jest.mocked(Notifications);
const permission = (granted: boolean) =>
  phone.requestPermissionsAsync.mockResolvedValue({ granted } as Notifications.NotificationPermissionsStatus);

beforeEach(() => jest.clearAllMocks());

test('stays off when notifications are not allowed', async () => {
  permission(false);
  expect(await setReminder('20:00')).toBe(false);
  expect(phone.scheduleNotificationAsync).not.toHaveBeenCalled();
  expect(getReminder()).toBeNull();
});

test('changing the time replaces the old reminder', async () => {
  permission(true);
  await setReminder('20:00');
  await setReminder('07:05');
  expect(phone.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(2);
  expect(phone.scheduleNotificationAsync.mock.lastCall?.[0].trigger).toMatchObject({ hour: 7, minute: 5 });
  expect(getReminder()).toBe('07:05');
});

test('turning it off cancels without asking for permission', async () => {
  expect(await setReminder(null)).toBe(true);
  expect(phone.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);
  expect(phone.requestPermissionsAsync).not.toHaveBeenCalled();
  expect(getReminder()).toBeNull();
});
