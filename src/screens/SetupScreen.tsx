import { useMemo, useState } from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { createMatch, type PlayerId } from "../engine/apa9";
import type { RootStackParamList } from "../types/navigation";
import { FELT_THEMES } from "../ui/feltThemes";
import { useFeltTheme } from "../ui/FeltThemeProvider";
import FeltBackground from "../ui/FeltBackground";

type Props = NativeStackScreenProps<RootStackParamList, "Setup">;

const skillLevels = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function SetupScreen({ navigation }: Props) {
  const [playerAName, setPlayerAName] = useState("Player A");
  const [playerBName, setPlayerBName] = useState("Player B");
  const [skillLevelA, setSkillLevelA] = useState(3);
  const [skillLevelB, setSkillLevelB] = useState(3);
  const [breaksFirst, setBreaksFirst] = useState<PlayerId>("A");
  const { feltTheme, setFeltTheme, appTheme } = useFeltTheme();

  const canStart = useMemo(() => playerAName.trim().length > 0 && playerBName.trim().length > 0, [
    playerAName,
    playerBName,
  ]);

  const startMatch = () => {
    const matchState = createMatch({
      playerAName: playerAName.trim() || "Player A",
      playerBName: playerBName.trim() || "Player B",
      skillLevelA,
      skillLevelB,
      breaksFirst,
    });
    navigation.navigate("LiveMatch", { matchState });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: appTheme.colors.background }]}>
      <FeltBackground />
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Players</Text>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Player A</Text>
          <TextInput
            value={playerAName}
            onChangeText={setPlayerAName}
            placeholder="Player A"
            placeholderTextColor="#6c7a89"
            style={[
              styles.input,
              { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
            ]}
          />
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Player B</Text>
          <TextInput
            value={playerBName}
            onChangeText={setPlayerBName}
            placeholder="Player B"
            placeholderTextColor="#6c7a89"
            style={[
              styles.input,
              { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
            ]}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Skill Levels</Text>
        <Text style={styles.label}>Player A</Text>
        <View style={styles.skillRow}>
          {skillLevels.map((level) => (
            <Pressable
              key={`a-${level}`}
              onPress={() => setSkillLevelA(level)}
              style={[
                styles.skillButton,
                { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
                skillLevelA === level && styles.skillButtonActive,
              ]}
            >
              <Text style={styles.skillButtonText}>{level}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={[styles.label, styles.labelSpacing]}>Player B</Text>
        <View style={styles.skillRow}>
          {skillLevels.map((level) => (
            <Pressable
              key={`b-${level}`}
              onPress={() => setSkillLevelB(level)}
              style={[
                styles.skillButton,
                { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
                skillLevelB === level && styles.skillButtonActive,
              ]}
            >
              <Text style={styles.skillButtonText}>{level}</Text>
            </Pressable>
          ))}
        </View>
      </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Felt Theme</Text>
          {FELT_THEMES.map((theme) => {
            const selected = theme.id === feltTheme.id;
            return (
              <Pressable
                key={theme.id}
                onPress={() => setFeltTheme(theme)}
                style={[
                  styles.themeRow,
                  { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
                  selected && styles.themeRowActive,
                ]}
              >
                <View style={[styles.themeSwatch, { backgroundColor: theme.background }]}>
                  <View style={[styles.themeSwatchAccent, { backgroundColor: theme.background2 }]} />
                </View>
              <Text style={styles.themeName}>{theme.name}</Text>
              {selected && <View style={styles.themeDot} />}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Who Breaks First?</Text>
        <View style={styles.segmentRow}>
          <Pressable
            onPress={() => setBreaksFirst("A")}
            style={[
              styles.segmentButton,
              { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
              breaksFirst === "A" && styles.segmentButtonActive,
            ]}
          >
            <Text style={styles.segmentText}>Player A</Text>
          </Pressable>
          <Pressable
            onPress={() => setBreaksFirst("B")}
            style={[
              styles.segmentButton,
              { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
              breaksFirst === "B" && styles.segmentButtonActive,
            ]}
          >
            <Text style={styles.segmentText}>Player B</Text>
          </Pressable>
        </View>
      </View>

      <Pressable
        onPress={startMatch}
        style={[styles.startButton, !canStart && styles.startButtonDisabled]}
        disabled={!canStart}
      >
        <Text style={styles.startButtonText}>Start Match</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: "#f2f5f7",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    color: "#9aa7b5",
    fontSize: 14,
    marginBottom: 6,
  },
  labelSpacing: {
    marginTop: 12,
  },
  input: {
    backgroundColor: "#121a22",
    borderColor: "#1f2a36",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#f2f5f7",
    fontSize: 16,
  },
  skillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillButton: {
    minWidth: 36,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: "#121a22",
    borderWidth: 1,
    borderColor: "#1f2a36",
    alignItems: "center",
  },
  skillButtonActive: {
    backgroundColor: "#1f3b5d",
    borderColor: "#4da3ff",
  },
  skillButtonText: {
    color: "#f2f5f7",
    fontWeight: "600",
  },
  segmentRow: {
    flexDirection: "row",
    gap: 12,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#121a22",
    borderWidth: 1,
    borderColor: "#1f2a36",
    alignItems: "center",
  },
  segmentButtonActive: {
    backgroundColor: "#1f3b5d",
    borderColor: "#4da3ff",
  },
  segmentText: {
    color: "#f2f5f7",
    fontWeight: "600",
  },
  startButton: {
    marginTop: "auto",
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: "#4da3ff",
    alignItems: "center",
  },
  startButtonDisabled: {
    backgroundColor: "#2b3a4b",
  },
  startButtonText: {
    color: "#0b0f14",
    fontWeight: "700",
    fontSize: 16,
  },
  themeRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#121a22",
    borderWidth: 1,
    borderColor: "#1f2a36",
    marginBottom: 10,
    gap: 12,
  },
  themeRowActive: {
    borderColor: "#4da3ff",
    backgroundColor: "#152233",
  },
  themeSwatch: {
    width: 40,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    overflow: "hidden",
  },
  themeSwatchAccent: {
    height: "50%",
    width: "100%",
    alignSelf: "flex-end",
  },
  themeName: {
    color: "#f2f5f7",
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
  },
  themeDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: "#4da3ff",
  },
});
