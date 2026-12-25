import { useState } from 'react';
import { Pressable } from 'react-native';
import Animated from 'react-native-reanimated';

import { Text } from '@/components/text';

const styles = {
  primary: ['border-leaf-dark bg-leaf', 'text-white'],
  secondary: ['border-line bg-paper', 'text-ink'],
  danger: ['border-line bg-clay-soft', 'text-clay'],
} as const;

type Props = {
  title: string;
  onPress: () => void;
  variant?: keyof typeof styles;
  disabled?: boolean;
};

/** The thick bottom edge flattens while pressed, and the margin keeps the layout still. */
export function Button({ title, onPress, variant = 'primary', disabled }: Props) {
  const [box, text] = styles[variant];
  const [pressed, setPressed] = useState(false);
  return (
    <Animated.View
      style={{
        transform: [{ scale: pressed ? 0.97 : 1 }],
        transitionProperty: 'transform',
        transitionDuration: '120ms',
      }}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        className={`items-center rounded-2xl border-2 border-b-[6px] px-4 py-3 active:mt-1 active:border-b-2 disabled:opacity-50 ${box}`}>
        <Text className={`font-heavy text-lg ${text}`}>{title}</Text>
      </Pressable>
    </Animated.View>
  );
}
