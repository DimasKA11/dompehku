import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Keeps a screen's main action in reach without covering the content. */
export function BottomBar({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View className="border-t-2 border-line bg-paper px-4 pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
      {children}
    </View>
  );
}
