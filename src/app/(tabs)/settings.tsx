import DateTimePicker from '@react-native-community/datetimepicker';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { Link, router, type Href } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, View } from 'react-native';

import { Button } from '@/components/button';
import { Panel } from '@/components/panel';
import { Text } from '@/components/text';
import { Toggle } from '@/components/toggle';
import { createBackup, parseBackup, restoreBackup, type Backup } from '@/db/queries';
import { isLockOn, phoneHasLock, setLock, unlock } from '@/lib/app-lock';
import { toDateString } from '@/lib/format';
import { DEFAULT_TIME, getReminder, setReminder } from '@/lib/reminder';

/** Writes a backup file, then opens Android's share sheet to save or send it. */
async function exportData() {
  try {
    const file = new File(Paths.cache, `dompehku-${toDateString(new Date())}.json`);
    file.create({ overwrite: true });
    await file.write(JSON.stringify(createBackup()));
    await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
  } catch {
    Alert.alert('Ekspor gagal', 'File cadangan tidak bisa dibuat. Coba lagi.');
  }
}

/** Lets the user pick a backup file and replaces all data after a confirmation. */
async function importData() {
  let backup: Backup;
  try {
    // Any file type: Android often does not recognise .json files as JSON.
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (result.canceled) return;
    backup = parseBackup(await new File(result.assets[0].uri).text());
  } catch {
    Alert.alert('Impor gagal', 'File ini bukan cadangan Dompehku yang valid.');
    return;
  }
  Alert.alert(
    'Ganti semua data?',
    `Data di HP ini akan diganti dengan ${backup.transactions.length} transaksi dari file. Ekspor dulu kalau data sekarang masih diperlukan.`,
    [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Ganti data',
        style: 'destructive',
        onPress: () => {
          try {
            restoreBackup(backup);
            router.navigate('/');
          } catch {
            Alert.alert('Impor gagal', 'Isi file rusak. Data lama tidak berubah.');
          }
        },
      },
    ],
  );
}

/** Tab "Pengaturan": links to other screens, app lock, daily reminder, export and import. */
export default function SettingsScreen() {
  const [lockOn, setLockOn] = useState(isLockOn);
  const [reminder, setReminderState] = useState(getReminder);
  const [pickingTime, setPickingTime] = useState(false);

  // null turns the reminder off. The switch always shows what was really saved.
  const changeReminder = async (time: string | null) => {
    try {
      if (await setReminder(time)) return;
      Alert.alert('Notifikasi belum diizinkan', 'Izinkan notifikasi untuk Dompehku di pengaturan HP.', [
        { text: 'Nanti', style: 'cancel' },
        { text: 'Buka pengaturan', onPress: () => Linking.openSettings() },
      ]);
    } catch {
      Alert.alert('Pengingat gagal diubah', 'Coba lagi.');
    } finally {
      setReminderState(getReminder());
    }
  };

  // Both turning on and turning off ask for the fingerprint or PIN first.
  const changeLock = async (on: boolean) => {
    try {
      if (on && !(await phoneHasLock())) {
        Alert.alert('HP belum punya kunci layar', 'Pasang PIN atau sidik jari di pengaturan HP dulu.');
        return;
      }
      if (!(await unlock())) return;
      setLock(on);
      setLockOn(on);
    } catch {
      Alert.alert('Kunci gagal diubah', 'Coba lagi.');
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Panel className="py-1">
        <LinkRow href="/categories" emoji="🏷️" title="Kategori" />
        <View className="h-px bg-line" />
        <LinkRow href="/recurring" emoji="🔁" title="Transaksi berulang" />
        <View className="h-px bg-line" />
        <LinkRow href="/about" emoji="👋" title="Tentang Dompehku" />
      </Panel>
      <Card
        emoji="🔒"
        title="Kunci aplikasi"
        text="Minta sidik jari, wajah, atau PIN HP saat Dompehku dibuka dan setelah ditinggal 1 menit.">
        <SwitchRow label="Kunci aplikasi" value={lockOn} onChange={changeLock} />
      </Card>
      <Card emoji="🔔" title="Pengingat harian" text="Notifikasi setiap hari supaya tidak lupa mencatat.">
        <SwitchRow
          label="Pengingat harian"
          value={reminder !== null}
          onChange={(on) => changeReminder(on ? DEFAULT_TIME : null)}
        />
        {reminder && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Jam pengingat, ${reminder}`}
            onPress={() => setPickingTime(true)}
            className="flex-row justify-between rounded-2xl border-2 border-line p-4 active:bg-cream">
            <Text className="text-base text-ink">Jam</Text>
            <Text className="text-base font-heavy text-ink">{reminder}</Text>
          </Pressable>
        )}
        {reminder && pickingTime && (
          <DateTimePicker
            value={new Date(2000, 0, 1, Number(reminder.slice(0, 2)), Number(reminder.slice(3)))}
            mode="time"
            is24Hour
            onValueChange={(_, date) => {
              setPickingTime(false);
              const pad = (n: number) => String(n).padStart(2, '0');
              changeReminder(`${pad(date.getHours())}:${pad(date.getMinutes())}`);
            }}
            onDismiss={() => setPickingTime(false)}
          />
        )}
      </Card>
      <Card
        emoji="📤"
        title="Ekspor"
        text="Data hanya tersimpan di HP ini. Ekspor secara rutin dan simpan filenya di tempat lain, misalnya Google Drive. File cadangan tidak dienkripsi.">
        <Button title="Ekspor data" onPress={exportData} />
      </Card>
      <Card
        emoji="📥"
        title="Impor"
        text="Kembalikan data dari file cadangan. Semua data di HP ini akan diganti.">
        <Button title="Impor data" variant="secondary" onPress={importData} />
      </Card>
    </ScrollView>
  );
}

/** A row that opens another screen. */
function LinkRow({ href, emoji, title }: { href: Href; emoji: string; title: string }) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="button" className="flex-row justify-between py-4 active:opacity-60">
        <Text className="text-lg font-heavy text-ink">
          {emoji} {title}
        </Text>
        <Text className="text-lg font-heavy text-leaf">›</Text>
      </Pressable>
    </Link>
  );
}

/** One setting: a title, an explanation, and its controls. */
type CardProps = {
  emoji: string;
  title: string;
  text: string;
  children: React.ReactNode;
};

function Card({ emoji, title, text, children }: CardProps) {
  return (
    <Panel className="gap-3">
      <Text className="text-lg font-heavy text-ink">
        {emoji} {title}
      </Text>
      <Text className="text-base text-muted">{text}</Text>
      {children}
    </Panel>
  );
}

type SwitchRowProps = {
  label: string;
  value: boolean;
  onChange: (on: boolean) => void;
};

function SwitchRow({ label, value, onChange }: SwitchRowProps) {
  return (
    <View className="flex-row items-center justify-between gap-3">
      <Text className="font-strong text-ink">{value ? 'Aktif' : 'Tidak aktif'}</Text>
      <Toggle label={label} value={value} onChange={onChange} />
    </View>
  );
}
