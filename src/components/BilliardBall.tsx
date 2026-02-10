import { useMemo, useRef } from "react";
import { Pressable, StyleSheet, ViewStyle } from "react-native";
import Svg, {
  Circle,
  Defs,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
  ClipPath,
  G,
  LinearGradient,
} from "react-native-svg";
import type { BallNumber } from "../engine/apa9";

type Props = {
  number: BallNumber;
  disabled?: boolean;
  interactive?: boolean;
  size?: number;
  onPress?: () => void;
  onLongPress?: () => void;
};

const BALL_COLORS: Record<BallNumber, string> = {
  1: "#f7d21b",
  2: "#1f5aa6",
  3: "#cc2c2c",
  4: "#5a2d82",
  5: "#e8751a",
  6: "#1d7f3f",
  7: "#7b1f2a",
  8: "#141414",
  9: "#f7d21b",
};

export default function BilliardBall({
  number,
  disabled = false,
  interactive = true,
  size = 64,
  onPress,
  onLongPress,
}: Props) {
  const gradientId = useRef(`ball-grad-${Math.random().toString(36).slice(2)}`).current;
  const clipId = useRef(`ball-clip-${Math.random().toString(36).slice(2)}`).current;
  const stripeGradId = useRef(`stripe-grad-${Math.random().toString(36).slice(2)}`).current;
  const stripeShadeId = useRef(`stripe-shade-${Math.random().toString(36).slice(2)}`).current;
  const radius = size / 2;
  const numberCircleRadius = size * 0.22;
  const numberFontSize = size * 0.24;
  const shadowOffset = size * 0.06;
  const stripeHeight = size * 0.34;
  const stripeWidth = size * 1.45;
  const stripeX = (size - stripeWidth) / 2;
  const stripeY = radius - stripeHeight / 2;
  const highlightCx = radius * 0.55;
  const highlightCy = number === 9 ? radius * 0.42 : radius * 0.55;
  const highlightR = number === 9 ? radius * 0.14 : radius * 0.18;
  const highlightOpacity = number === 9 ? 0.24 : 0.35;

  const baseColor = BALL_COLORS[number];
  const containerStyle = useMemo<ViewStyle>(
    () => ({
      width: size,
      height: size,
      opacity: disabled ? 0.4 : 1,
    }),
    [size, disabled],
  );

  return (
    <Pressable
      style={[styles.container, containerStyle, disabled && styles.disabled]}
      disabled={disabled || !interactive}
      onPress={interactive ? onPress : undefined}
      onLongPress={interactive ? onLongPress : undefined}
      delayLongPress={250}
    >
      <Svg width={size} height={size}>
        <Defs>
          <RadialGradient
            id={gradientId}
            cx="30%"
            cy="28%"
            rx="70%"
            ry="70%"
            fx="30%"
            fy="28%"
          >
            <Stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
            <Stop offset="35%" stopColor={baseColor} stopOpacity="0.95" />
            <Stop offset="100%" stopColor="#000000" stopOpacity="0.35" />
          </RadialGradient>
          <ClipPath id={clipId}>
            <Circle cx={radius} cy={radius} r={radius} />
          </ClipPath>
          <LinearGradient id={stripeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#d9d9d9" stopOpacity="0.4" />
            <Stop offset="14%" stopColor="#f5f5f5" stopOpacity="1" />
            <Stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
            <Stop offset="86%" stopColor="#f5f5f5" stopOpacity="1" />
            <Stop offset="100%" stopColor="#d9d9d9" stopOpacity="0.4" />
          </LinearGradient>
          <LinearGradient id={stripeShadeId} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#dcdcdc" stopOpacity="0.35" />
            <Stop offset="50%" stopColor="#ffffff" stopOpacity="0" />
            <Stop offset="100%" stopColor="#dcdcdc" stopOpacity="0.2" />
          </LinearGradient>
        </Defs>

        <Circle
          cx={radius + shadowOffset}
          cy={radius + shadowOffset}
          r={radius * 0.98}
          fill="#000000"
          opacity={0.2}
        />
        <Circle cx={radius} cy={radius} r={radius} fill={`url(#${gradientId})`} />

        {number === 9 && (
          <G clipPath={`url(#${clipId})`}>
            <Rect
              x={stripeX}
              y={stripeY}
              width={stripeWidth}
              height={stripeHeight}
              rx={stripeHeight * 0.5}
              ry={stripeHeight * 0.5}
              fill={`url(#${stripeGradId})`}
            />
            <Rect
              x={stripeX}
              y={stripeY}
              width={stripeWidth}
              height={stripeHeight}
              rx={stripeHeight * 0.5}
              ry={stripeHeight * 0.5}
              fill={`url(#${stripeShadeId})`}
              opacity={0.6}
            />
          </G>
        )}

        <Circle
          cx={radius}
          cy={radius}
          r={radius * 0.98}
          stroke="#ffffff"
          strokeOpacity={0.15}
          strokeWidth={size * 0.04}
          fill="transparent"
        />
        <Circle
          cx={highlightCx}
          cy={highlightCy}
          r={highlightR}
          fill="#ffffff"
          opacity={highlightOpacity}
        />

        <Circle
          cx={radius + size * 0.02}
          cy={radius + size * 0.02}
          r={numberCircleRadius}
          fill="#000000"
          opacity={0.15}
        />
        <Circle
          cx={radius}
          cy={radius}
          r={numberCircleRadius}
          fill="#f5f5f5"
          stroke="#e3e3e3"
          strokeWidth={size * 0.02}
        />
        <SvgText
          x={radius}
          y={radius}
          fontSize={numberFontSize}
          fontWeight="700"
          fill="#111111"
          textAnchor="middle"
          alignmentBaseline="middle"
        >
          {number}
        </SvgText>
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  disabled: {
    shadowOpacity: 0,
    elevation: 0,
  },
});
