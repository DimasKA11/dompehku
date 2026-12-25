import { Link } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { BalanceScene } from '@/components/balance-scene';
import { CategorySpending } from '@/components/category-spending';
import { Mascot } from '@/components/mascot';
import { MonthSwitcher } from '@/components/month-switcher';
import { Panel } from '@/components/panel';
import { Text } from '@/components/text';
import { TransactionRow } from '@/components/transaction-row';
import { getBalance, getMonthTotals, listTransactions } from '@/db/queries';
import { useRefresh } from '@/hooks/use-refresh';
import { currentMonth, formatDay, formatRupiah } from '@/lib/format';
import { mascotMood, skyTime } from '@/lib/summary';

/** How many transactions the home screen shows. The rest is in the Histori tab. */
const RECENT_COUNT = 5;

/** Everything this screen shows for one month. */
const load = (month: string) => ({
  balance: getBalance(),
  totals: getMonthTotals(month),
  recent: listTransactions(month).slice(0, RECENT_COUNT),
  sky: skyTime(new Date().getHours()),
});

/** Tab "Beranda": the balance, this month's summary, budgets, and the latest transactions. */
export default function HomeScreen() {
  const [month, setMonth] = useState(currentMonth);
  const [data, setData] = useState(() => load(month));
  useRefresh(useCallback(() => setData(load(month)), [month]));

  const sum = (type: 'income' | 'expense') =>
    data.totals.reduce((total, c) => (c.type === type ? total + c.total : total), 0);
  const income = sum('income');
  const expense = sum('expense');
  const spending = data.totals.filter((c) => c.type === 'expense');

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <BalanceScene balance={data.balance} sky={data.sky} mood={mascotMood(spending, data.sky)} />

      {/* Month summary */}
      <Panel className="gap-3">
        <MonthSwitcher month={month} onChange={setMonth} />
        <View className="flex-row gap-3">
          <Stat label="↓ Pemasukan" value={income} box="bg-leaf-soft" text="text-leaf" />
          <Stat label="↑ Pengeluaran" value={expense} box="bg-clay-soft" text="text-clay" />
        </View>
        <View className="flex-row justify-between gap-3 px-1">
          <Text className="text-muted">Selisih</Text>
          <Text className="font-heavy text-ink">{formatRupiah(income - expense)}</Text>
        </View>
      </Panel>

      {/* Spending and budgets */}
      <Panel className="gap-4">
        <View className="flex-row items-center justify-between gap-3">
          <Text className="flex-1 font-heavy text-ink">Pengeluaran per kategori</Text>
          <Link href="/budget" className="py-2 font-strong text-leaf">
            Atur anggaran
          </Link>
        </View>
        {spending.length === 0 && <Text className="text-muted">Belum ada pengeluaran di bulan ini.</Text>}
        {spending.map((c) => (
          <CategorySpending key={c.id} category={c} monthExpense={expense} />
        ))}
      </Panel>

      {/* Latest transactions */}
      <Panel>
        <View className="flex-row items-center justify-between gap-3">
          <Text className="flex-1 font-heavy text-ink">Transaksi terakhir</Text>
          <Link href={{ pathname: '/history', params: { month } }} className="py-2 font-strong text-leaf">
            Lihat semua
          </Link>
        </View>
        {data.recent.length === 0 && (
          <View className="items-center gap-3 py-4">
            <Mascot size={104} />
            <Text className="text-center text-muted">Belum ada transaksi di bulan ini.</Text>
          </View>
        )}
        {data.recent.map((item) => (
          <TransactionRow
            key={item.id}
            item={item}
            detail={[formatDay(item.date), item.note].filter(Boolean).join(' · ')}
            className="border-t border-line py-3"
          />
        ))}
      </Panel>
    </ScrollView>
  );
}

function Stat({ label, value, box, text }: { label: string; value: number; box: string; text: string }) {
  return (
    <View className={`flex-1 gap-1 rounded-2xl p-3 ${box}`}>
      <Text className={`text-sm ${text}`}>{label}</Text>
      <Text className={`text-lg font-heavy ${text}`} numberOfLines={1} adjustsFontSizeToFit>
        {formatRupiah(value)}
      </Text>
    </View>
  );
}
