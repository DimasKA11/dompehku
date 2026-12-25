import type { ColorValue } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

/** Line drawings on a 24 x 24 grid. To add an icon, add its name and paths here. */
const PATHS = {
  home: [
    'M4 11 L12 4 L20 11 V19 A1.5 1.5 0 0 1 18.5 20.5 H5.5 A1.5 1.5 0 0 1 4 19 Z',
    'M9.5 20.5 V14.5 H14.5 V20.5',
  ],
  history: ['M6 3.5 H18 V20.5 L15 18.5 L12 20.5 L9 18.5 L6 20.5 Z', 'M9.5 8.5 H14.5 M9.5 12.5 H14.5'],
  chart: ['M4 20.5 H20', 'M7 20.5 V13 M12 20.5 V5 M17 20.5 V9.5'],
  settings: [
    'M12 2.8 V5.6 M12 18.4 V21.2 M2.8 12 H5.6 M18.4 12 H21.2 M5.5 5.5 L7.5 7.5 M16.5 16.5 L18.5 18.5 M5.5 18.5 L7.5 16.5 M16.5 7.5 L18.5 5.5',
  ],
} as const;

type Props = { name: keyof typeof PATHS; color: ColorValue };

export function TabIcon({ name, color }: Props) {
  const line = { stroke: color, strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
      {PATHS[name].map((d) => (
        <Path key={d} d={d} {...line} />
      ))}
      {/* The gear is spokes around two circles. */}
      {name === 'settings' && (
        <>
          <Circle cx={12} cy={12} r={6.2} {...line} />
          <Circle cx={12} cy={12} r={2} {...line} />
        </>
      )}
    </Svg>
  );
}
