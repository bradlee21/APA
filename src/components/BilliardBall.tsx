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
  const radius = size / 2;
  const numberCircleRadius = size * 0.22;
  const numberFontSize = size * 0.24;
  const shadowOffset = size * 0.06;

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
        </Defs>

        <Circle
          cx={radius + shadowOffset}
          cy={radius + shadowOffset}
          r={radius * 0.98}
          fill="#000000"
          opacity={0.2}
        />
        <Circle cx={radius} cy={radius} r={radius} fill={`url(#${gradientId})`} />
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
          cx={radius * 0.55}
          cy={radius * 0.55}
          r={radius * 0.18}
          fill="#ffffff"
          opacity={0.35}
        />

        {number === 9 && (
          <G clipPath={`url(#${clipId})`}>
            <Rect
              x={size * 0.1}
              y={size * 0.35}
              width={size * 0.8}
              height={size * 0.3}
              rx={size * 0.12}
              fill="#f5f5f5"
            />
          </G>
        )}

        <Circle cx={radius} cy={radius} r={numberCircleRadius} fill="#f5f5f5" />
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
