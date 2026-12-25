import { View } from 'react-native';

import { CategoryIcon } from '@/components/category-icon';
import { GrowingBar } from '@/components/growing-bar';
import { Text } from '@/components/text';
import { formatRupiah } from '@/lib/format';
import { budgetStatus } from '@/lib/summary';

const styles = {
  ok: ['bg-leaf', 'text-muted'],
  near: ['bg-honey-mark', 'text-honey'],
  over: ['bg-clay-mark', 'text-clay'],
} as const;

type Props = {
  category: { id: number; name: string; total: number; budget: number | null };
  monthExpense: number;
};

/** With a budget the bar shows how much of it is used, otherwise the share of all spending. */
export function CategorySpending({ category: { id, name, total, budget }, monthExpense }: Props) {
  const share = budget ? total / budget : total / monthExpense;
  const [bar, text] = budget ? styles[budgetStatus(total, budget)] : ['bg-sand', 'text-muted'];
  const percent = Math.round(share * 100);

  let detail = `${percent}% dari pengeluaran`;
  if (budget) {
    const left = budget - total;
    detail = left < 0 ? `⚠️ Lewat ${formatRupiah(-left)}` : `Sisa ${formatRupiah(left)}`;
    if (budgetStatus(total, budget) === 'near') detail = `⚠️ ${detail}`;
  }

  return (
    <View className="flex-row items-center gap-3">
      <CategoryIcon id={id} name={name} />
      <View className="flex-1 gap-1">
        <View className="flex-row justify-between gap-3">
          <Text className="flex-1 font-strong text-ink">{name}</Text>
          <Text className="font-heavy text-ink">{formatRupiah(total)}</Text>
        </View>
        <View className="h-4 overflow-hidden rounded-full border-2 border-line bg-cream">
          <GrowingBar axis="width" to={`${Math.min(percent, 100)}%`} className={`rounded-full ${bar}`} />
        </View>
        <View className="flex-row flex-wrap justify-between gap-x-3">
          <Text className={`text-sm ${text}`}>{detail}</Text>
          {budget && <Text className="text-sm text-muted">dari {formatRupiah(budget)}</Text>}
        </View>
      </View>
    </View>
  );
}
