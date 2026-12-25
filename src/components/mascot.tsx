import { View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

export type Mood = 'happy' | 'worried' | 'sleepy';

const OUTLINE = '#4a3b35';
const HOOD = '#fffaf0';
const HAIR = '#f79ab4';
const SKIN = '#ffe7d8';
const line = { stroke: OUTLINE, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

const fill = { position: 'absolute', inset: 0 } as const;

// Two waves, then a rest.
const wave = {
  '0%, 40%, 100%': { transform: [{ rotate: '0deg' }] },
  '10%, 30%': { transform: [{ rotate: '14deg' }] },
  '20%': { transform: [{ rotate: '-6deg' }] },
};
const blink = {
  '0%, 94%, 100%': { transform: [{ scaleY: 1 }] },
  '97%': { transform: [{ scaleY: 0.1 }] },
};
const breathe = {
  from: { transform: [{ scaleY: 1 }] },
  to: { transform: [{ scaleY: 1.025 }] },
};

type Props = { size: number; mood?: Mood; paused?: boolean };

/** The mascot: a chibi anime girl in a cat hoodie, like the cat in the logo. Decoration only. */
export function Mascot({ size, mood = 'happy', paused = false }: Props) {
  const reducedMotion = useReducedMotion();
  const loop = {
    animationIterationCount: 'infinite',
    animationTimingFunction: 'ease-in-out',
    animationPlayState: paused || reducedMotion ? 'paused' : 'running',
  } as const;

  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View
        style={{
          width: size,
          height: (size * 142) / 130,
          transformOrigin: '50% 100%',
          animationName: breathe,
          animationDuration: mood === 'sleepy' ? '2.6s' : '1.8s',
          animationDirection: 'alternate',
          ...loop,
        }}>
        {/* The origins are the shoulder and the middle of the eyes in the drawing. */}
        {mood === 'happy' && (
          <Animated.View
            style={{
              ...fill,
              transformOrigin: '63% 70%',
              animationName: wave,
              animationDuration: '3.5s',
              ...loop,
            }}>
            <Drawing>
              <Circle cx={113} cy={76} r={6.5} fill={SKIN} {...line} />
              <Path d="M80 94 C92 94 101 88 105 78 L117 84 C113 98 99 108 82 109 Z" fill={HOOD} {...line} />
            </Drawing>
          </Animated.View>
        )}
        <View style={fill}>
          <Drawing>
            <Body />
            {mood !== 'happy' && (
              <>
                <Circle cx={89} cy={119} r={5} fill={SKIN} {...line} />
                <Path d="M78 96 C87 99 94 107 95 116 L83 119 C82 113 80 109 77 107 Z" fill={HOOD} {...line} />
              </>
            )}
            <Head />
            <Face mood={mood} />
          </Drawing>
        </View>
        {mood !== 'sleepy' && (
          <Animated.View
            style={{
              ...fill,
              transformOrigin: '50% 47%',
              animationName: blink,
              animationDuration: '4.5s',
              ...loop,
            }}>
            <Drawing>
              <Eye x={46} side={-1} />
              <Eye x={74} side={1} />
            </Drawing>
          </Animated.View>
        )}
      </Animated.View>
    </View>
  );
}

/** Every layer shares one viewBox so they line up. */
function Drawing({ children }: { children: React.ReactNode }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 130 142">
      {children}
    </Svg>
  );
}

function Body() {
  return (
    <G>
      {/* Legs and shoes */}
      <Path d="M47 122 L47 133 L57 133 L57 122 M63 122 L63 133 L73 133 L73 122" fill={SKIN} {...line} />
      <Path
        d="M43 139 C42 133 47 131 57 132 L57 139 Z M77 139 C78 133 73 131 63 132 L63 139 Z"
        fill="#1a7552"
        {...line}
      />
      {/* Hoodie */}
      <Path
        d="M42 88 C34 100 32 114 34 125 C50 129 70 129 86 125 C88 114 86 100 78 88 Z"
        fill={HOOD}
        {...line}
      />
      <Path d="M34 119 C50 123 70 123 86 119 L86 125 C70 129 50 129 34 125 Z" fill="#2f9b70" {...line} />
      {/* The hand holding a coin */}
      <Circle cx={54} cy={110} r={10} fill="#f8cf4a" {...line} />
      <Circle cx={54} cy={110} r={5.5} fill="none" stroke="#c08a1e" strokeWidth={2} />
      <Circle cx={44} cy={114} r={5} fill={SKIN} {...line} />
      <Path d="M42 94 C33 99 29 108 31 117 L42 119 C41 113 43 109 47 106 Z" fill={HOOD} {...line} />
    </G>
  );
}

function Head() {
  return (
    <G>
      {/* Hood with cat ears, one orange */}
      <Path d="M20 42 L16 9 C16 5 20 4 22 6 L50 18 Z" fill="#f4a65a" {...line} />
      <Path d="M100 42 L104 9 C104 5 100 4 98 6 L70 18 Z" fill={HOOD} {...line} />
      <Path d="M24 27 L22 14 L34 19 Z M96 27 L98 14 L86 19 Z" fill="#f7a8b0" />
      <Path
        d="M60 11 C90 11 107 32 105 58 C103 82 85 95 60 95 C35 95 17 82 15 58 C13 32 30 11 60 11 Z"
        fill={HOOD}
        {...line}
      />
      <Path d="M58 12 C31 12 14 31 15 54 C30 50 46 36 58 12 Z" fill="#f4a65a" />
      <Path
        d="M60 11 C90 11 107 32 105 58 C103 82 85 95 60 95 C35 95 17 82 15 58 C13 32 30 11 60 11 Z"
        fill="none"
        {...line}
      />
      <Path
        d="M60 24 C83 24 96 40 95 60 C94 80 79 91 60 91 C41 91 26 80 25 60 C24 40 37 24 60 24 Z"
        fill="#c96f8c"
        {...line}
      />
      {/* Face */}
      <Path d="M31 56 C31 74 45 89 60 89 C75 89 89 74 89 56 C89 40 31 40 31 56 Z" fill={SKIN} />
      <Path d="M31 60 C32 76 46 89 60 89 C74 89 88 76 89 60" fill="none" {...line} strokeWidth={2} />
    </G>
  );
}

function Face({ mood }: { mood: Mood }) {
  return (
    <G>
      <Ellipse cx={38} cy={77} rx={5.5} ry={3} fill="#f98f9a" opacity={0.7} />
      <Ellipse cx={82} cy={77} rx={5.5} ry={3} fill="#f98f9a" opacity={0.7} />
      {mood === 'happy' && (
        <Path d="M54 79 Q60 81 66 79 Q65 86 60 86 Q55 86 54 79 Z" fill="#d6505f" {...line} strokeWidth={2} />
      )}
      {mood === 'worried' && (
        <Path d="M53 83 Q56.5 79 60 82 Q63.5 85 67 81" fill="none" {...line} strokeWidth={2} />
      )}
      {mood === 'sleepy' && (
        <>
          <Path d="M38 66 Q46 73 53 66 M67 66 Q74 73 82 66" fill="none" {...line} strokeWidth={3} />
          <Ellipse cx={60} cy={82} rx={2.5} ry={3} fill="#d6505f" {...line} strokeWidth={2} />
        </>
      )}
      <Hair />
      {mood === 'worried' && (
        <>
          <Path d="M39 51 L50 47 M81 51 L70 47" fill="none" {...line} strokeWidth={2.5} />
          <Path
            d="M95 34 C100 41 101 44 98 47 C95 49 91 47 91 43 C91 40 93 37 95 34 Z"
            fill="#8fd3f5"
            {...line}
            strokeWidth={2}
          />
        </>
      )}
      {/* White, because she only sleeps under the night sky. */}
      {mood === 'sleepy' && (
        <Path
          d="M110 34 L119 34 L110 45 L119 45 M119 17 L126 17 L119 25 L126 25"
          fill="none"
          stroke="#ffffff"
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
    </G>
  );
}

function Hair() {
  return (
    <G>
      {/* Side locks, fringe, shine */}
      <Path d="M28 50 C22 68 24 88 33 101 C39 91 37 72 36 52 Z" fill={HAIR} {...line} strokeWidth={2} />
      <Path d="M92 50 C98 68 96 88 87 101 C81 91 83 72 84 52 Z" fill={HAIR} {...line} strokeWidth={2} />
      <Path
        d="M27 58 C24 38 39 25 60 25 C81 25 96 38 93 58 C88 55 85 50 83 44 C81 50 77 54 71 56 C72 51 71 46 69 41 C65 49 58 54 48 56 C50 51 50 47 49 43 C45 50 36 56 27 58 Z"
        fill={HAIR}
        {...line}
        strokeWidth={2}
      />
      <Path d="M43 34 Q59 27 77 34" fill="none" stroke="#ffd6e1" strokeWidth={3.5} strokeLinecap="round" />
    </G>
  );
}

/** side is -1 for the left eye and 1 for the right, so the lashes point outward. */
function Eye({ x, side }: { x: number; side: -1 | 1 }) {
  return (
    <G>
      <Ellipse cx={x} cy={67} rx={7} ry={9} fill="#1f4f3d" />
      <Ellipse cx={x} cy={71} rx={5} ry={4.5} fill="#5cc894" />
      <Circle cx={x - 2.2} cy={63} r={3} fill="#ffffff" />
      <Circle cx={x + 2.6} cy={70.5} r={1.5} fill="#ffffff" />
      <Path
        d={`M${x - side * 7.5} 62 C${x - side * 6} 55 ${x + side * 6} 55 ${x + side * 8} 64 L${x + side * 10.5} 61`}
        fill="none"
        {...line}
        strokeWidth={3}
      />
    </G>
  );
}
