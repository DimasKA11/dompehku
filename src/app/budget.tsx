import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmountInput, inputClass } from '@/components/amount-input';
import { BottomBar } from '@/components/bottom-bar';
import { Button } from '@/components/button';
import { CategoryIcon } from '@/components/category-icon';
import { Text } from '@/components/text';
import { listCategories, saveBudgets } from '@/db/queries';

/** Screen "Anggaran bulanan": a monthly limit for each expense category. */
export default function BudgetScreen() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState(() =>
    listCategories()
      .filter((c) => c.type === 'expense')
      .map((c) => ({ id: c.id, name: c.name, budget: c.budget ?? 0 })),
  );

  const save = () => {
    try {
      saveBudgets(items);
    } catch {
      Alert.alert('Anggaran gagal disimpan', 'Coba lagi.');
      return;
    }
    // Unlike router.back(), a second tap here does nothing.
    router.dismissTo('/');
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={insets.top + 56}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16 }}>
        <Text className="text-base text-muted">
          Batas pengeluaran tiap bulan, berlaku untuk semua bulan. Kosongkan kalau tidak perlu batas.
        </Text>
        <View className="rounded-3xl border-2 border-b-[6px] border-line bg-paper px-4 py-1">
          {items.map((item, index) => (
            <View
              key={item.id}
              className={`flex-row items-center gap-3 py-3 ${index > 0 ? 'border-t border-line' : ''}`}>
              <CategoryIcon id={item.id} name={item.name} />
              <Text className="flex-1 font-strong text-ink">{item.name}</Text>
              <AmountInput
                label={`Anggaran ${item.name} dalam rupiah`}
                className={`${inputClass} w-40 text-right`}
                placeholder="Tanpa batas"
                value={item.budget}
                onChange={(budget) =>
                  setItems(items.map((other) => (other.id === item.id ? { ...other, budget } : other)))
                }
              />
            </View>
          ))}
        </View>
      </ScrollView>
      <BottomBar>
        <Button title="Simpan" onPress={save} />
      </BottomBar>
    </KeyboardAvoidingView>
  );
}
