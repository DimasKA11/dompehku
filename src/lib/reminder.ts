import Storage from 'expo-sqlite/kv-store';
import * as Notifications from 'expo-notifications';

const CHANNEL = 'reminder';
export const DEFAULT_TIME = '20:00';

/** The daily reminder time as HH:MM, or null when it is off. */
export const getReminder = () => Storage.getItemSync('reminder') || null;

/** Returns false when the phone does not allow notifications. */
export async function setReminder(time: string | null) {
  if (time) {
    // Android 13+ only shows the permission prompt once a channel exists.
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Pengingat harian',
      // eslint-disable-next-line import/namespace -- it exists, the rule cannot read this enum
      importance: Notifications.AndroidImportance.DEFAULT,
    });
    const { granted } = await Notifications.requestPermissionsAsync();
    if (!granted) return false;
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
  Storage.setItemSync('reminder', '');
  if (time) {
    const [hour, minute] = time.split(':').map(Number);
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Dompehku', body: 'Sudah catat pengeluaran hari ini?' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, channelId: CHANNEL, hour, minute },
    });
    Storage.setItemSync('reminder', time);
  }
  return true;
}
