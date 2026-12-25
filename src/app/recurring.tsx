import { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';

import { CategoryIcon } from '@/components/category-icon';
import { Panel } from '@/components/panel';
import { Text } from '@/components/text';
import { deleteRecurring, listRecurring } from '@/db/queries';
import { formatDate, formatRupiah } from '@/lib/format';

/** Screen "Transaksi berulang": the list, and a button to stop each one. */
export default function RecurringScreen() {
  const [items, setItems] = useState(listRecurring);

  const confirmStop = (item: (typeof items)[number]) =>
    Alert.alert(
      `Hentikan ${item.note || item.category}?`,
      'Transaksi ini tidak dicatat otomatis lagi. Yang sudah tercatat tetap ada.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hentikan',
          style: 'destructive',
          onPress: () => {
            deleteRecurring(item.id);
            setItems(listRecurring());
          },
        },
      ],
    );

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Text className="text-base text-muted">
        Dicatat otomatis tiap bulan saat Dompehku dibuka. Untuk menambah, nyalakan &quot;Ulangi tiap
        bulan&quot; waktu mencatat transaksi.
      </Text>
      {items.length === 0 && (
        <Text className="py-8 text-center text-muted">Belum ada transaksi berulang.</Text>
      )}
      {items.map((item) => (
        <Panel key={item.id} className="gap-3">
          <View className="flex-row items-center gap-3">
            <CategoryIcon id={item.categoryId} name={item.category} />
            <View className="flex-1">
              <Text className="font-strong text-ink">{item.note || item.category}</Text>
              <Text className="text-sm text-muted">
                Tiap tanggal {item.day}, berikutnya {formatDate(item.nextDate)}
              </Text>
            </View>
          </View>
          <View className="flex-row items-center justify-between gap-3 border-t border-line pt-1">
            <Text className={`font-heavy ${item.type === 'income' ? 'text-leaf' : 'text-clay'}`}>
              {item.type === 'income' ? '+' : '-'}
              {formatRupiah(item.amount)}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Hentikan ${item.note || item.category}`}
              onPress={() => confirmStop(item)}
              className="px-2 py-3 active:opacity-60">
              <Text className="font-strong text-clay">Hentikan</Text>
            </Pressable>
          </View>
        </Panel>
      ))}
    </ScrollView>
  );
}
