import { View, type DimensionValue } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

type Props = {
  axis: 'width' | 'height';
  to: DimensionValue;
  className: string;
};

/** A bar that grows from zero, again each time its value changes. */
export function GrowingBar({ axis, to, className }: Props) {
  const reducedMotion = useReducedMotion();
  return (
    <Animated.View
      style={{
        height: '100%',
        [axis]: to,
        animationName: {
          from: { [axis]: typeof to === 'string' ? '0%' : 0 },
          to: { [axis]: to },
        },
        animationDuration: reducedMotion ? 0 : '700ms',
        animationTimingFunction: 'ease-out',
      }}>
      <View className={`flex-1 ${className}`} />
    </Animated.View>
  );
}
