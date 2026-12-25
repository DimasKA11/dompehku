import { View } from 'react-native';

import { Text } from '@/components/text';

const emojis: Record<string, string | undefined> = {
  Makan: '🍜',
  Transport: '🛵',
  Belanja: '🛍️',
  Tagihan: '🧾',
  Kesehatan: '💊',
  Hiburan: '🎬',
  Lainnya: '📦',
  Gaji: '💼',
  Bonus: '🎁',
};
const colors = [
  'bg-emerald-100',
  'bg-sky-100',
  'bg-amber-100',
  'bg-rose-100',
  'bg-violet-100',
  'bg-teal-100',
];

/** Categories the user added have no emoji, so they show their first letter. */
export function CategoryIcon({ id, name }: { id: number; name: string }) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      className={`h-11 w-11 items-center justify-center rounded-2xl border-2 border-black/5 ${colors[id % colors.length]}`}>
      <Text className="text-lg font-heavy text-muted">{emojis[name] ?? name.charAt(0).toUpperCase()}</Text>
    </View>
  );
}
