import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { CategoryIcon } from '@/components/category-icon';
import { Panel } from '@/components/panel';
import { Text } from '@/components/text';
import { listCategories } from '@/db/queries';

/** Screen "Kategori": the list. Tapping one opens category.tsx. */
export default function CategoriesScreen() {
  const [categories, setCategories] = useState(listCategories);
  useFocusEffect(useCallback(() => setCategories(listCategories()), []));

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Text className="text-base text-muted">
        Ketuk kategori untuk mengganti nama atau menghapusnya. Kategori baru dibuat waktu mencatat transaksi.
      </Text>
      {(['expense', 'income'] as const).map((type) => (
        <View key={type} className="gap-2">
          <Text className="px-1 font-heavy text-ink">{type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</Text>
          <Panel className="py-1">
            {categories
              .filter((c) => c.type === type)
              .map((c, index) => (
                <Link key={c.id} href={{ pathname: '/category', params: { id: c.id } }} asChild>
                  <Pressable
                    accessibilityRole="button"
                    className={`flex-row items-center gap-3 py-3 active:opacity-60 ${index > 0 ? 'border-t border-line' : ''}`}>
                    <CategoryIcon id={c.id} name={c.name} />
                    <Text className="flex-1 font-strong text-ink">{c.name}</Text>
                    <Text className="text-lg font-heavy text-leaf">›</Text>
                  </Pressable>
                </Link>
              ))}
          </Panel>
        </View>
      ))}
    </ScrollView>
  );
}
