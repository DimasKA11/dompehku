import { View } from 'react-native';

/** A chunky card, like a panel in a game menu. */
export function Panel({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return (
    <View className={`rounded-3xl border-2 border-b-[6px] border-line bg-paper p-4 ${className}`}>
      {children}
    </View>
  );
}
