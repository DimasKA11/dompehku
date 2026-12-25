import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Fragment, useEffect, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { Text } from '@/components/text';
import colors from '@/lib/colors';

/** A small jump when a tab becomes active. */
const bounce = {
  '0%': { transform: [{ scale: 0.8 }] },
  '50%': { transform: [{ scale: 1.2 }] },
  '100%': { transform: [{ scale: 1 }] },
};

/**
 * The bar at the bottom: the tabs, with the (+) button in the middle.
 * The tabs themselves (order, title, icon) are listed in src/app/(tabs)/_layout.tsx.
 */
export function TabBar({ state, descriptors, navigateToTab, insets }: BottomTabBarProps) {
  const keyboardOpen = useKeyboardOpen();
  // Otherwise the bar sits on top of the keyboard and hides search results.
  if (keyboardOpen) return null;

  const middle = Math.floor(state.routes.length / 2);
  return (
    <View
      accessibilityRole="tablist"
      className="flex-row items-center border-t-2 border-line bg-paper px-2 pt-2"
      style={{ paddingBottom: insets.bottom + 8 }}>
      {state.routes.map((route, index) => {
        const { title, tabBarIcon } = descriptors[route.key].options;
        return (
          <Fragment key={route.key}>
            {index === middle && <AddButton />}
            <TabButton
              title={title ?? route.name}
              icon={tabBarIcon}
              active={index === state.index}
              onPress={() => navigateToTab(route.key)}
            />
          </Fragment>
        );
      })}
    </View>
  );
}

type TabButtonProps = {
  title: string;
  icon: BottomTabBarProps['descriptors'][string]['options']['tabBarIcon'];
  active: boolean;
  onPress: () => void;
};

function TabButton({ title, icon, active, onPress }: TabButtonProps) {
  const reducedMotion = useReducedMotion();
  const color = active ? colors.leaf.DEFAULT : colors.muted;
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={title}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      className="flex-1 items-center gap-0.5 py-1 active:opacity-60">
      <Animated.View
        style={active && !reducedMotion ? { animationName: bounce, animationDuration: '300ms' } : undefined}>
        {icon?.({ focused: active, color, size: 26 })}
      </Animated.View>
      <Text numberOfLines={1} className={`text-xs ${active ? 'font-heavy text-leaf' : 'text-muted'}`}>
        {title}
      </Text>
    </Pressable>
  );
}

/** Opens the form for a new transaction. navigate, unlike push, opens only one on a double tap. */
function AddButton() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Catat transaksi"
      onPress={() => router.navigate('/transaction')}
      className="mx-1 h-14 w-14 items-center justify-center rounded-2xl border-2 border-b-[6px] border-leaf-dark bg-leaf active:mt-1 active:h-[52px] active:border-b-2">
      <Text className="text-3xl leading-9 font-heavy text-white">+</Text>
    </Pressable>
  );
}

function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return open;
}
