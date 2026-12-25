import { Pressable, View } from 'react-native';

import { GrowingBar } from '@/components/growing-bar';
import { Text } from '@/components/text';
import type { MonthTotal } from '@/db/queries';
import { formatCompact, formatMonth, formatMonthShort, formatRupiah } from '@/lib/format';
import { niceMax } from '@/lib/summary';

const HEIGHT = 180;

type Props = {
  months: MonthTotal[];
  selected: string;
  onSelect: (month: string) => void;
};

/** Two bars per month, income and expenses. Built from plain Views, so there is no chart library. */
export function MonthChart({ months, selected, onSelect }: Props) {
  const max = niceMax(Math.max(...months.flatMap((m) => [m.income, m.expense])));
  const height = (value: number) => (value > 0 ? Math.max(2, (value / max) * HEIGHT) : 0);

  return (
    <View className="gap-4">
      <View className="flex-row gap-4">
        <Legend color="bg-leaf" label="Pemasukan" />
        <Legend color="bg-clay-mark" label="Pengeluaran" />
      </View>
      <View className="flex-row gap-2">
        <View className="items-end justify-between" style={{ height: HEIGHT + 16, marginTop: -8 }}>
          {[max, max / 2, 0].map((tick) => (
            <Text key={tick} className="text-xs text-muted">
              {formatCompact(tick)}
            </Text>
          ))}
        </View>
        <View className="flex-1">
          <View className="absolute inset-x-0 top-0 justify-between" style={{ height: HEIGHT }}>
            <View className="h-px bg-line" />
            <View className="h-px bg-line" />
            <View className="h-px bg-sand" />
          </View>
          <View className="flex-row">
            {months.map(({ month, income, expense }) => (
              <Pressable
                key={month}
                accessibilityRole="button"
                accessibilityState={{ selected: month === selected }}
                accessibilityLabel={`${formatMonth(month)}, pemasukan ${formatRupiah(income)}, pengeluaran ${formatRupiah(expense)}`}
                onPress={() => onSelect(month)}
                className="flex-1 items-center gap-1">
                <View
                  className={`w-full flex-row items-end justify-center rounded-t-lg ${month === selected ? 'bg-line/40' : ''}`}
                  style={{ height: HEIGHT, gap: 2 }}>
                  <GrowingBar axis="height" to={height(income)} className="w-3.5 rounded-t bg-leaf" />
                  <GrowingBar axis="height" to={height(expense)} className="w-3.5 rounded-t bg-clay-mark" />
                </View>
                <Text className={`py-1 text-xs ${month === selected ? 'font-heavy text-ink' : 'text-muted'}`}>
                  {formatMonthShort(month)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View className="flex-row items-center gap-2">
      <View className={`h-3 w-3 rounded ${color}`} />
      <Text className="text-sm text-muted">{label}</Text>
    </View>
  );
}
