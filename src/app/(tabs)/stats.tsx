import { useCallback, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { MonthChart } from '@/components/month-chart';
import { MonthSwitcher } from '@/components/month-switcher';
import { Panel } from '@/components/panel';
import { Text } from '@/components/text';
import { getMonthHistory } from '@/db/queries';
import { useRefresh } from '@/hooks/use-refresh';
import { currentMonth, formatMonth, formatRupiah } from '@/lib/format';

/** Tab "Grafik": six months of income and expenses, ending at the chosen month. */
export default function StatsScreen() {
  const [lastMonth, setLastMonth] = useState(currentMonth);
  const [months, setMonths] = useState(() => getMonthHistory(lastMonth));
  // The month highlighted in both the chart and the table.
  const [selected, setSelected] = useState(lastMonth);
  useRefresh(useCallback(() => setMonths(getMonthHistory(lastMonth)), [lastMonth]));

  const changeMonth = (month: string) => {
    setLastMonth(month);
    setSelected(month);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Panel className="gap-4">
        <MonthSwitcher month={lastMonth} onChange={changeMonth} />
        <Text className="font-heavy text-ink">Pemasukan dan pengeluaran, 6 bulan</Text>
        {months.some((m) => m.income || m.expense) ? (
          <MonthChart months={months} selected={selected} onSelect={setSelected} />
        ) : (
          <Text className="py-8 text-center text-muted">Belum ada transaksi dalam 6 bulan ini.</Text>
        )}
      </Panel>

      {/* The same numbers as a table, newest month first */}
      <View className="overflow-hidden rounded-3xl border-2 border-b-[6px] border-line bg-paper">
        {months.toReversed().map((m, index) => (
          <View
            key={m.month}
            className={`gap-1 p-4 ${index > 0 ? 'border-t border-line' : ''} ${m.month === selected ? 'bg-line/40' : ''}`}>
            <View className="flex-row justify-between gap-3">
              <Text className="font-heavy text-ink">{formatMonth(m.month)}</Text>
              <Text className="font-heavy text-ink">{formatRupiah(m.income - m.expense)}</Text>
            </View>
            <View className="flex-row justify-between gap-3">
              <Text className="text-sm text-leaf">
                {m.income > 0 && '+'}
                {formatRupiah(m.income)}
              </Text>
              <Text className="text-sm text-clay">
                {m.expense > 0 && '-'}
                {formatRupiah(m.expense)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
