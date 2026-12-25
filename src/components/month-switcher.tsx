import { Pressable, View } from 'react-native';

import { Text } from '@/components/text';
import { formatMonth, shiftMonth } from '@/lib/format';

type Props = {
  /** YYYY-MM */
  month: string;
  onChange: (month: string) => void;
};

/** The month's name between a previous and a next button. */
export function MonthSwitcher({ month, onChange }: Props) {
  return (
    <View className="flex-row items-center justify-between">
      <MonthButton label="Bulan sebelumnya" icon="‹" onPress={() => onChange(shiftMonth(month, -1))} />
      <Text className="text-lg font-heavy text-ink">{formatMonth(month)}</Text>
      <MonthButton label="Bulan berikutnya" icon="›" onPress={() => onChange(shiftMonth(month, 1))} />
    </View>
  );
}

function MonthButton({ label, icon, onPress }: { label: string; icon: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-12 w-12 items-center justify-center rounded-2xl border-2 border-b-[6px] border-line bg-paper active:mt-1 active:h-11 active:border-b-2">
      <Text className="font-heavy text-2xl leading-7 text-leaf">{icon}</Text>
    </Pressable>
  );
}
