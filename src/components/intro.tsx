import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeOut, useReducedMotion } from 'react-native-reanimated';

import { Mascot } from '@/components/mascot';
import { Text } from '@/components/text';

const DURATION_MS = 2200;

const jumpIn = {
  '0%': { opacity: 0, transform: [{ translateY: 160 }, { scale: 0.6 }] },
  '60%': { opacity: 1, transform: [{ translateY: -14 }, { scale: 1.06 }] },
  '100%': { opacity: 1, transform: [{ translateY: 0 }, { scale: 1 }] },
};
const popIn = {
  '0%': { opacity: 0, transform: [{ translateY: 26 }] },
  '65%': { opacity: 1, transform: [{ translateY: -7 }] },
  '100%': { opacity: 1, transform: [{ translateY: 0 }] },
};
const fadeIn = { from: { opacity: 0 }, to: { opacity: 1 } };

/** Plays once when the app starts. A tap skips it. */
export function Intro({ onDone }: { onDone: () => void }) {
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const timer = setTimeout(onDone, DURATION_MS);
    return () => clearTimeout(timer);
  }, [onDone]);

  // With reduced motion everything is simply there from the start.
  const enter = (animationName: object, durationMs: number, delayMs: number) =>
    reducedMotion
      ? {}
      : ({
          animationName,
          animationDuration: durationMs,
          animationDelay: delayMs,
          animationTimingFunction: 'ease-out',
          animationFillMode: 'both',
        } as const);

  return (
    <Animated.View exiting={FadeOut.duration(300)} style={{ position: 'absolute', inset: 0 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dompehku, oleh Dimas Kartiko Aji. Lewati pembuka"
        onPress={onDone}
        className="flex-1 items-center justify-center bg-cream">
        <Animated.View style={enter(jumpIn, 700, 0)}>
          <Mascot size={190} />
        </Animated.View>
        <View className="flex-row pt-4">
          {[...'Dompehku'].map((letter, index) => (
            <Animated.View key={index} style={enter(popIn, 450, 450 + index * 60)}>
              <Text className="text-5xl font-heavy text-leaf">{letter}</Text>
            </Animated.View>
          ))}
        </View>
        <Animated.View style={enter(fadeIn, 400, 1100)}>
          <Text className="pt-1 text-base text-muted">Catat uang dengan tenang</Text>
        </Animated.View>
        <Animated.View
          style={{
            position: 'absolute',
            bottom: 48,
            ...enter(fadeIn, 400, 1300),
          }}>
          <Text className="text-sm text-muted">oleh Dimas Kartiko Aji</Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}
