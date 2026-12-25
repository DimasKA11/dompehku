import { Link } from 'expo-router';
import { Pressable, View } from 'react-native';

import { CategoryIcon } from '@/components/category-icon';
import { Text } from '@/components/text';
import type { TransactionItem } from '@/db/queries';
import { formatRupiah } from '@/lib/format';

type Props = {
  item: TransactionItem;
  /** The small line under the category name. Empty hides it. */
  detail: string;
  /** Borders and corners, which depend on where the row sits in its card. */
  className?: string;
};

/** One transaction. Tapping it opens the form to edit it. */
export function TransactionRow({ item, detail, className = '' }: Props) {
  const isIncome = item.type === 'income';
  return (
    <Link href={{ pathname: '/transaction', params: { id: item.id } }} asChild>
      <Pressable
        accessibilityRole="button"
        className={`flex-row items-center gap-3 active:opacity-60 ${className}`}>
        <CategoryIcon id={item.categoryId} name={item.category} />
        <View className="flex-1">
          <Text className="font-strong text-ink">{item.category}</Text>
          {detail !== '' && (
            <Text className="text-sm text-muted" numberOfLines={1}>
              {detail}
            </Text>
          )}
        </View>
        <Text className={`font-heavy ${isIncome ? 'text-leaf' : 'text-clay'}`}>
          {isIncome ? '+' : '-'}
          {formatRupiah(item.amount)}
        </Text>
      </Pressable>
    </Link>
  );
}
