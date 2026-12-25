import { zodResolver } from '@hookform/resolvers/zod';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AmountInput, inputClass } from '@/components/amount-input';
import { BottomBar } from '@/components/bottom-bar';
import { Button } from '@/components/button';
import { CategoryPicker } from '@/components/category-picker';
import { DateField } from '@/components/date-field';
import { Panel } from '@/components/panel';
import { Text } from '@/components/text';
import { Toggle } from '@/components/toggle';
import {
  addCategory,
  deleteTransaction,
  firstRepeat,
  getTransaction,
  listCategories,
  saveRecurring,
  saveTransaction,
  transactionInput,
  type TransactionInput,
} from '@/db/queries';
import type { CategoryType } from '@/db/schema';
import colors from '@/lib/colors';
import { formatDate, today } from '@/lib/format';

/**
 * The form to add a transaction, or to edit one when the address has an id (/transaction?id=3).
 * React Hook Form holds the values, and the rules are in transactionInput in queries.ts.
 */
export default function TransactionScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : undefined;
  const [existing] = useState(() => (id ? getTransaction(id) : undefined));
  const [type, setType] = useState<CategoryType>(existing?.type ?? 'expense');
  const [categories, setCategories] = useState(listCategories);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [repeat, setRepeat] = useState(false);

  const { control, handleSubmit, setValue, setError, formState } = useForm({
    resolver: zodResolver(transactionInput),
    defaultValues: {
      amount: existing?.amount ?? 0,
      categoryId: existing?.categoryId ?? 0,
      date: existing?.date ?? today(),
      note: existing?.note ?? '',
    },
  });
  const { errors } = formState;
  const date = useWatch({ control, name: 'date' });

  // A ref, because a fast double tap lands before a disabled button can render.
  const saved = useRef(false);
  const onValid = (values: TransactionInput) => {
    if (saved.current) return;
    saved.current = true;
    try {
      if (repeat) saveRecurring(values, today());
      else saveTransaction(values, id);
      router.back();
    } catch {
      saved.current = false;
      setError('root', { message: 'Transaksi gagal disimpan. Coba lagi.' });
    }
  };

  const confirmDelete = () =>
    Alert.alert('Hapus transaksi?', 'Transaksi yang dihapus tidak bisa dikembalikan.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          deleteTransaction(id!);
          router.back();
        },
      },
    ]);

  const createCategory = () => {
    const name = newCategory.trim();
    if (!name) return;
    const categoryId = addCategory(name, type);
    setCategories(listCategories());
    setValue('categoryId', categoryId, { shouldValidate: true });
    setNewCategory('');
    setAddingCategory(false);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={insets.top + 56}>
      <Stack.Screen options={{ title: id ? 'Ubah transaksi' : 'Catat transaksi' }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16 }}>
        {/* Expense or income, and the amount */}
        <Panel className="gap-4">
          <View className="flex-row rounded-2xl bg-cream p-1">
            {(['expense', 'income'] as const).map((value) => (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ checked: type === value }}
                onPress={() => {
                  if (type === value) return;
                  setType(value);
                  setValue('categoryId', 0);
                }}
                className={`flex-1 items-center rounded-xl py-3 ${type === value ? (value === 'income' ? 'bg-leaf' : 'bg-clay') : ''}`}>
                <Text className={`font-heavy ${type === value ? 'text-white' : 'text-muted'}`}>
                  {value === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                </Text>
              </Pressable>
            ))}
          </View>
          <View className="flex-row items-center gap-2 px-2">
            <Text className="text-2xl font-heavy text-muted">Rp</Text>
            <Controller
              control={control}
              name="amount"
              render={({ field }) => (
                <AmountInput
                  label="Nominal dalam rupiah"
                  className={`h-16 min-w-0 flex-1 text-4xl font-heavy ${type === 'income' ? 'text-leaf' : 'text-clay'}`}
                  autoFocus={!id}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </View>
          <ErrorText message={errors.amount?.message} />
        </Panel>

        {/* Category */}
        <Panel className="gap-3">
          <Text className="font-heavy text-ink">Kategori</Text>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <CategoryPicker
                categories={categories.filter((c) => c.type === type)}
                value={field.value}
                onChange={field.onChange}>
                {!addingCategory && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Tambah kategori baru"
                    onPress={() => setAddingCategory(true)}
                    className="w-1/4 items-center gap-1 border-2 border-transparent px-1 py-2">
                    <View className="h-11 w-11 items-center justify-center rounded-2xl border-2 border-dashed border-sand">
                      <Text className="text-xl text-muted">+</Text>
                    </View>
                    <Text className="text-xs text-muted">Baru</Text>
                  </Pressable>
                )}
              </CategoryPicker>
            )}
          />
          {addingCategory && (
            <View className="flex-row gap-2">
              <TextInput
                accessibilityLabel="Nama kategori baru"
                autoFocus
                className={`${inputClass} min-w-0 flex-1`}
                placeholder="Nama kategori"
                placeholderTextColor={colors.muted}
                maxLength={30}
                value={newCategory}
                onChangeText={setNewCategory}
                onSubmitEditing={createCategory}
              />
              <Button
                title="Tambah"
                variant="secondary"
                disabled={!newCategory.trim()}
                onPress={createCategory}
              />
            </View>
          )}
          <ErrorText message={errors.categoryId?.message} />
        </Panel>

        {/* Date and note */}
        <Panel className="gap-3">
          <Text className="font-heavy text-ink">Tanggal</Text>
          <Controller
            control={control}
            name="date"
            render={({ field }) => <DateField value={field.value} onChange={field.onChange} />}
          />
          <Text className="font-heavy text-ink">Catatan (opsional)</Text>
          <Controller
            control={control}
            name="note"
            render={({ field }) => (
              <TextInput
                accessibilityLabel="Catatan"
                className={inputClass}
                placeholder="Misalnya: makan siang"
                placeholderTextColor={colors.muted}
                maxLength={200}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          <ErrorText message={errors.date?.message ?? errors.note?.message} />
        </Panel>

        {/* Repeat every month, only for a new transaction */}
        {!id && (
          <Panel className="flex-row items-center gap-3">
            <View className="flex-1">
              <Text className="font-heavy text-ink">Ulangi tiap bulan</Text>
              <Text className="text-sm text-muted">
                {repeat
                  ? `Berikutnya tercatat otomatis ${formatDate(firstRepeat(date, today()))}`
                  : 'Untuk gaji, kos, atau langganan'}
              </Text>
            </View>
            <Toggle label="Ulangi tiap bulan" value={repeat} onChange={setRepeat} />
          </Panel>
        )}
        {id && <Button title="Hapus transaksi" variant="danger" onPress={confirmDelete} />}
      </ScrollView>
      <BottomBar>
        <ErrorText message={errors.root?.message} />
        <Button title="Simpan" onPress={() => handleSubmit(onValid)()} />
      </BottomBar>
    </KeyboardAvoidingView>
  );
}

/** A message under a field. Shows nothing without a message. */
function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <Text accessibilityRole="alert" className="pb-1 text-sm text-clay">
      {message}
    </Text>
  );
}
