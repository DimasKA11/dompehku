import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable } from 'react-native';

import { Text } from '@/components/text';
import { formatDate, parseDate, toDateString } from '@/lib/format';

/** Shows a YYYY-MM-DD date. Tapping it opens the phone's date picker. */
export function DateField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Tanggal, ${formatDate(value)}`}
        onPress={() => setOpen(!open)}
        className="rounded-2xl border-2 border-line bg-white p-4">
        <Text className="text-base text-ink">{formatDate(value)}</Text>
      </Pressable>
      {open && (
        <DateTimePicker
          value={parseDate(value)}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onValueChange={(_, date) => {
            setOpen(false);
            onChange(toDateString(date));
          }}
          onDismiss={() => setOpen(false)}
        />
      )}
    </>
  );
}
