import { Pressable, View } from 'react-native';

import { CategoryIcon } from '@/components/category-icon';
import { Text } from '@/components/text';

type Props = {
  categories: { id: number; name: string }[];
  value: number;
  onChange: (id: number) => void;
  /** Extra tiles after the categories, a quarter of the width each. */
  children?: React.ReactNode;
};

/** Categories as tiles, four per row. Only one can be selected, and 0 means none. */
export function CategoryPicker({ categories, value, onChange, children }: Props) {
  return (
    <View className="flex-row flex-wrap">
      {categories.map((c) => (
        <Pressable
          key={c.id}
          accessibilityRole="radio"
          accessibilityLabel={c.name}
          accessibilityState={{ checked: value === c.id }}
          onPress={() => onChange(c.id)}
          className={`w-1/4 items-center gap-1 rounded-2xl border-2 px-1 py-2 ${value === c.id ? 'border-leaf bg-leaf-soft' : 'border-transparent'}`}>
          <CategoryIcon id={c.id} name={c.name} />
          <Text
            numberOfLines={1}
            className={`text-xs ${value === c.id ? 'font-heavy text-leaf' : 'text-muted'}`}>
            {c.name}
          </Text>
        </Pressable>
      ))}
      {children}
    </View>
  );
}
