import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, SectionList, TextInput, View } from 'react-native';

import { inputClass } from '@/components/amount-input';
import { Mascot } from '@/components/mascot';
import { MonthSwitcher } from '@/components/month-switcher';
import { Text } from '@/components/text';
import { TransactionRow } from '@/components/transaction-row';
import { findTransactions, SEARCH_LIMIT } from '@/db/queries';
import type { CategoryType } from '@/db/schema';
import { useRefresh } from '@/hooks/use-refresh';
import colors from '@/lib/colors';
import { currentMonth, formatDay, formatRupiah } from '@/lib/format';
import { groupByDay } from '@/lib/summary';

const TYPE_FILTERS = [
  { label: 'Semua', type: undefined },
  { label: 'Pemasukan', type: 'income' },
  { label: 'Pengeluaran', type: 'expense' },
] as const;

/** Tab "Histori": one month of transactions, or results from every month while the search box has text. */
export default function HistoryScreen() {
  // The month lives in the address, so "Lihat semua" on the home screen can choose it.
  const { month = currentMonth() } = useLocalSearchParams<{ month?: string }>();
  const [text, setText] = useState('');
  const [type, setType] = useState<CategoryType>();
  const searching = text.trim() !== '';

  const load = useCallback(
    () => findTransactions(searching ? { text, type } : { month, type }),
    [searching, text, type, month],
  );
  const [result, setResult] = useState(load);
  useRefresh(useCallback(() => setResult(load()), [load]));

  return (
    <View className="flex-1">
      {/* Search box and filters. They stay in place while the list scrolls. */}
      <View className="gap-3 border-b-2 border-line px-4 pb-3 pt-1">
        <View>
          <TextInput
            accessibilityLabel="Cari transaksi"
            className={`${inputClass} pr-14`}
            placeholder="Cari catatan, kategori, nominal"
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            value={text}
            onChangeText={setText}
          />
          {searching && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hapus pencarian"
              onPress={() => setText('')}
              className="absolute bottom-0 right-0 top-0 w-14 items-center justify-center active:opacity-60">
              <Text className="text-2xl font-heavy text-muted">×</Text>
            </Pressable>
          )}
        </View>
        <View className="flex-row gap-2">
          {TYPE_FILTERS.map((filter) => {
            const checked = type === filter.type;
            return (
              <Pressable
                key={filter.label}
                accessibilityRole="radio"
                accessibilityState={{ checked }}
                onPress={() => setType(filter.type)}
                className={`flex-1 items-center rounded-2xl border-2 px-1 py-2.5 ${checked ? 'border-leaf bg-leaf-soft' : 'border-line bg-paper'}`}>
                <Text className={`text-sm font-heavy ${checked ? 'text-leaf' : 'text-muted'}`}>
                  {filter.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {searching ? (
          <Text className="px-1 text-muted">Hasil dari semua bulan</Text>
        ) : (
          <MonthSwitcher month={month} onChange={(next) => router.setParams({ month: next })} />
        )}
      </View>

      {/* Transactions, one card per day */}
      <SectionList
        sections={groupByDay(result.items)}
        keyExtractor={(item) => String(item.id)}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <View className="flex-row flex-wrap justify-between gap-x-3 px-1">
            <Text className="text-muted">
              {result.count} transaksi
              {result.count > result.items.length && `, tampil ${SEARCH_LIMIT} terbaru`}
            </Text>
            <View className="flex-row gap-3">
              {result.income > 0 && (
                <Text className="font-heavy text-leaf">+{formatRupiah(result.income)}</Text>
              )}
              {result.expense > 0 && (
                <Text className="font-heavy text-clay">-{formatRupiah(result.expense)}</Text>
              )}
            </View>
          </View>
        }
        ListEmptyComponent={
          <View className="items-center gap-3 py-8">
            <Mascot size={104} />
            <Text className="text-center text-muted">
              {searching ? 'Tidak ada transaksi yang cocok.' : 'Belum ada transaksi di bulan ini.'}
            </Text>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View className="flex-row justify-between gap-3 px-1 pb-2 pt-6">
            <Text className="font-heavy text-ink">{formatDay(section.date)}</Text>
            <Text className="text-muted">{formatRupiah(section.total)}</Text>
          </View>
        )}
        renderItem={({ item, index, section }) => {
          const first = index === 0 ? 'rounded-t-3xl border-t-2' : 'border-t';
          const last = index === section.data.length - 1 ? 'rounded-b-3xl border-b-[6px]' : '';
          return (
            <TransactionRow
              item={item}
              detail={item.note}
              className={`border-x-2 border-line bg-paper p-4 ${first} ${last}`}
            />
          );
        }}
      />
    </View>
  );
}
