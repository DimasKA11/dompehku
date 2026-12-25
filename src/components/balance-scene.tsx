import { useIsFocused } from 'expo-router';
import { View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { Mascot, type Mood } from '@/components/mascot';
import { Text } from '@/components/text';
import { formatRupiah } from '@/lib/format';
import type { SkyTime } from '@/lib/summary';

const layer = { position: 'absolute', inset: 0 } as const;

const drift = {
  from: { transform: [{ translateX: -4 }] },
  to: { transform: [{ translateX: 22 }] },
};

// Fades in below the balance and out near the grass, so petals never cross the text.
const fall = {
  '0%': {
    opacity: 0,
    transform: [{ translateX: 0 }, { translateY: 0 }, { rotate: '0deg' }],
  },
  '15%': { opacity: 1 },
  '50%': {
    transform: [{ translateX: -22 }, { translateY: 55 }, { rotate: '160deg' }],
  },
  '85%': { opacity: 1 },
  '100%': {
    opacity: 0,
    transform: [{ translateX: -16 }, { translateY: 115 }, { rotate: '340deg' }],
  },
};

const PETALS = [
  { left: '12%', duration: 7, delay: 0 },
  { left: '30%', duration: 9, delay: 3 },
  { left: '45%', duration: 8, delay: 1.5 },
  { left: '58%', duration: 10, delay: 5 },
  { left: '78%', duration: 7.5, delay: 4 },
  { left: '96%', duration: 9, delay: 2 },
] as const;

// The first two sky colors sit behind the balance, so they stay dark enough for white text.
const COLORS = {
  day: {
    sky: ['#1f5fa6', '#2f77bf', '#7cc0ec', '#d9f1fb'],
    cloud: ['#ffffff', '#b9dbf4'],
    farHill: '#6fb3a6',
    grass: ['#9bd66f', '#4fa35c'],
    blades: '#3f8f4f',
  },
  evening: {
    sky: ['#4a2f6b', '#a8456b', '#f2935c', '#ffd9a0'],
    cloud: ['#ffe3cf', '#f2a58e'],
    farHill: '#a9677a',
    grass: ['#b5a654', '#5f8248'],
    blades: '#4b6a3a',
  },
  night: {
    sky: ['#111a3d', '#24356b', '#3f5594', '#7f8fc4'],
    cloud: ['#6f80b8', '#53649c'],
    farHill: '#2c4a63',
    grass: ['#3c7558', '#1f4a3c'],
    blades: '#17382e',
  },
} as const;
type Colors = (typeof COLORS)[SkyTime];

type Props = { balance: number; sky: SkyTime; mood: Mood };

/** The balance over an anime sky that follows the time of day. The scenery is decoration only. */
export function BalanceScene({ balance, sky, mood }: Props) {
  const colors = COLORS[sky];
  // This screen stays mounted under the others, so it must not keep drawing there.
  const focused = useIsFocused();
  const reducedMotion = useReducedMotion();
  const loop = {
    animationIterationCount: 'infinite',
    animationPlayState: focused && !reducedMotion ? 'running' : 'paused',
  } as const;

  return (
    <View className="h-60 overflow-hidden rounded-3xl border-2 border-b-[6px] border-line bg-[#2467ad]">
      <View
        className="absolute inset-0"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        <Sky sky={sky} />
        {/* shortcut: the scene grows with the card width, so on a tablet clouds reach the text. */}
        {[
          { x: 26, y: 162, scale: 0.95, duration: '9s' },
          { x: 206, y: 156, scale: 0.85, duration: '13s' },
        ].map(({ duration, ...cloud }) => (
          <Animated.View
            key={cloud.x}
            style={{
              ...layer,
              animationName: drift,
              animationDuration: duration,
              animationDirection: 'alternate',
              animationTimingFunction: 'ease-in-out',
              ...loop,
            }}>
            <Scene>
              <Cloud {...cloud} colors={colors.cloud} />
            </Scene>
          </Animated.View>
        ))}
        <View style={layer}>
          <Hills colors={colors} />
        </View>
        {PETALS.map(({ left, duration, delay }) => (
          <Animated.View
            key={left}
            style={{
              position: 'absolute',
              left,
              top: 98,
              width: 10,
              height: 6,
              borderRadius: 5,
              backgroundColor: '#fbb6cb',
              opacity: 0,
              animationName: fall,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
              animationTimingFunction: 'linear',
              ...loop,
            }}
          />
        ))}
        <View className="absolute -bottom-1 right-3">
          <Mascot size={114} mood={mood} paused={!focused} />
        </View>
      </View>
      <View className="p-5">
        <Text className="font-strong text-base text-white">Saldo</Text>
        <Text className="font-heavy text-4xl text-white" numberOfLines={1} adjustsFontSizeToFit>
          {formatRupiah(balance)}
        </Text>
      </View>
    </View>
  );
}

/** Every layer shares one viewBox so they line up. */
function Scene({ children }: { children: React.ReactNode }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 340 232" preserveAspectRatio="xMidYMax slice">
      {children}
    </Svg>
  );
}

const STARS = [
  [18, 104],
  [48, 122],
  [92, 100],
  [128, 134],
  [196, 104],
  [226, 126],
  [262, 98],
  [318, 108],
  [300, 24],
  [324, 54],
  [270, 14],
] as const;

function Sky({ sky }: { sky: SkyTime }) {
  const [top, upper, lower, bottom] = COLORS[sky].sky;
  return (
    <Scene>
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={top} />
          <Stop offset="0.42" stopColor={upper} />
          <Stop offset="0.7" stopColor={lower} />
          <Stop offset="1" stopColor={bottom} />
        </LinearGradient>
      </Defs>
      <Rect width={340} height={232} fill="url(#sky)" />
      {sky === 'evening' && (
        <>
          <Circle cx={172} cy={166} r={40} fill="#ffe9b8" opacity={0.35} />
          <Circle cx={172} cy={166} r={27} fill="#fff1c9" />
        </>
      )}
      {sky === 'night' && (
        <>
          {STARS.map(([x, y], i) => (
            <Circle key={x} cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.1} fill="#fff6d8" />
          ))}
          <Path d="M176 106 A15 15 0 1 0 190 128 A12.5 12.5 0 0 1 176 106 Z" fill="#fff1c9" />
        </>
      )}
    </Scene>
  );
}

function Hills({ colors }: { colors: Colors }) {
  return (
    <Scene>
      <Defs>
        <LinearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors.grass[0]} />
          <Stop offset="1" stopColor={colors.grass[1]} />
        </LinearGradient>
      </Defs>
      <Path d="M0 186 Q50 160 110 180 T230 172 T340 178 L340 232 L0 232 Z" fill={colors.farHill} />
      <Path d="M0 204 Q90 176 190 198 T340 196 L340 232 L0 232 Z" fill="url(#grass)" />
      <Path
        d="M28 212 l3 -9 l3 9 M74 206 l3 -9 l3 9 M150 216 l3 -9 l3 9 M112 222 l3 -9 l3 9"
        fill="none"
        stroke={colors.blades}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Scene>
  );
}

const PUFFS = [
  [0, 0, 20],
  [22, -16, 25],
  [50, -26, 30],
  [80, -10, 24],
  [102, 2, 17],
] as const;

type CloudProps = {
  x: number;
  y: number;
  scale: number;
  colors: Colors['cloud'];
};

/** Light puffs over the same shape in a darker shade, the flat shading anime skies use. */
function Cloud({ x, y, scale, colors: [light, shade] }: CloudProps) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      {PUFFS.map(([cx, cy, r]) => (
        <Circle key={cx} cx={cx} cy={cy + 6} r={r} fill={shade} />
      ))}
      <Rect x={-20} y={2} width={139} height={24} rx={12} fill={shade} />
      {PUFFS.map(([cx, cy, r]) => (
        <Circle key={cx} cx={cx - 2} cy={cy - 2} r={r - 3} fill={light} />
      ))}
    </G>
  );
}
