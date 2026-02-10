import { useRef } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { useFeltTheme } from "./FeltThemeProvider";

export default function FeltBackground() {
  const { appTheme } = useFeltTheme();
  const gradientId = useRef(`felt-grad-${Math.random().toString(36).slice(2)}`).current;

  return (
    <View pointerEvents="none" style={styles.container}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFillObject}>
        <Defs>
          <RadialGradient id={gradientId} cx="50%" cy="35%" r="70%">
            <Stop offset="0%" stopColor={appTheme.colors.background2} stopOpacity="0.95" />
            <Stop offset="60%" stopColor={appTheme.colors.background} stopOpacity="1" />
            <Stop offset="100%" stopColor={appTheme.colors.vignette} stopOpacity="1" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
      </Svg>
      <View style={styles.noiseOverlay} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  noiseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255,255,255,0.02)",
    opacity: 0.4,
  },
});
