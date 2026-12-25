import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, TextInput } from 'react-native';

import { inputClass } from '@/components/amount-input';
import { Button } from '@/components/button';
import { CategoryPicker } from '@/components/category-picker';
import { Panel } from '@/components/panel';
import { Text } from '@/components/text';
import { countCategoryUse, deleteCategory, listCategories, renameCategory } from '@/db/queries';

/** Screen "Ubah kategori": rename or delete one category (/category?id=3). */
export default function CategoryScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [categories] = useState(listCategories);
  const [use] = useState(() => countCategoryUse(id));
  const category = categories.find((c) => c.id === id);
  const [name, setName] = useState(category?.name ?? '');
  const [error, setError] = useState('');
  const [moveTo, setMoveTo] = useState(0);
  if (!category) return null;

  const others = categories.filter((c) => c.type === category.type && c.id !== id);
  const target = others.find((c) => c.id === moveTo);
  const inUse = use.transactions + use.recurring > 0;
  const useText = [
    use.transactions && `${use.transactions} transaksi`,
    use.recurring && `${use.recurring} transaksi berulang`,
  ]
    .filter(Boolean)
    .join(' dan ');

  const save = () => {
    if (!renameCategory(id, name.trim())) return setError('Nama ini sudah dipakai kategori lain.');
    // Unlike router.back(), a second tap here does nothing.
    router.dismissTo('/categories');
  };

  const confirmDelete = () =>
    Alert.alert(
      `Hapus ${category.name}?`,
      `${target ? `${useText} pindah ke ${target.name}. ` : ''}Kategori dan anggarannya tidak bisa dikembalikan.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            try {
              deleteCategory(id, target?.id);
              router.dismissTo('/categories');
            } catch {
              Alert.alert('Kategori gagal dihapus', 'Tidak ada data yang berubah. Coba lagi.');
            }
          },
        },
      ],
    );

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Panel className="gap-3">
        <Text className="font-heavy text-ink">Nama</Text>
        <TextInput
          accessibilityLabel="Nama kategori"
          className={inputClass}
          maxLength={30}
          value={name}
          onChangeText={(value) => {
            setName(value);
            setError('');
          }}
        />
        {error !== '' && (
          <Text accessibilityRole="alert" className="text-sm text-clay">
            {error}
          </Text>
        )}
        <Button title="Simpan" disabled={!name.trim() || name.trim() === category.name} onPress={save} />
      </Panel>
      <Panel className="gap-3">
        <Text className="font-heavy text-ink">Hapus kategori</Text>
        {!inUse && <Text className="text-muted">Kategori ini belum dipakai transaksi apa pun.</Text>}
        {inUse && others.length === 0 && (
          <Text className="text-muted">
            Dipakai {useText}. Buat kategori lain dulu supaya ada tempat memindahkannya.
          </Text>
        )}
        {inUse && others.length > 0 && (
          <>
            <Text className="text-muted">Dipakai {useText}. Pilih kategori penggantinya:</Text>
            <CategoryPicker categories={others} value={moveTo} onChange={setMoveTo} />
          </>
        )}
        <Button title="Hapus kategori" variant="danger" disabled={inUse && !target} onPress={confirmDelete} />
      </Panel>
    </ScrollView>
  );
}
