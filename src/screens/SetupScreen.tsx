import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  LayoutAnimation,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { createMatch, type PlayerId } from "../engine/apa9";
import type { RootStackParamList } from "../types/navigation";
import { FELT_THEMES } from "../ui/feltThemes";
import { useFeltTheme } from "../ui/FeltThemeProvider";
import FeltBackground from "../ui/FeltBackground";

type Props = NativeStackScreenProps<RootStackParamList, "Setup">;

type AccordionId = "players" | "settings" | null;

const skillLevels = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const START_BAR_HEIGHT = 96;

type AccordionCardProps = {
  title: string;
  expanded: boolean;
  preview?: string;
  onToggle: () => void;
  cardStyle?: {
    backgroundColor?: string;
    borderColor?: string;
  };
  children: ReactNode;
};

function AccordionCard({
  title,
  expanded,
  preview,
  onToggle,
  cardStyle,
  children,
}: AccordionCardProps) {
  return (
    <View style={[styles.card, cardStyle]}>
      <Pressable style={styles.cardHeader} onPress={onToggle}>
        <View style={styles.cardHeaderText}>
          <Text style={styles.cardTitle}>{title}</Text>
          {!expanded && preview ? <Text style={styles.cardPreview}>{preview}</Text> : null}
        </View>
        <Text style={styles.cardChevron}>{expanded ? "-" : "+"}</Text>
      </Pressable>
      {expanded && <View style={styles.cardContent}>{children}</View>}
    </View>
  );
}

export default function SetupScreen({ navigation }: Props) {
  const [playerAName, setPlayerAName] = useState("Player A");
  const [playerBName, setPlayerBName] = useState("Player B");
  const [skillLevelA, setSkillLevelA] = useState(3);
  const [skillLevelB, setSkillLevelB] = useState(3);
  const [breaksFirst, setBreaksFirst] = useState<PlayerId>("A");
  const [expandedSection, setExpandedSection] = useState<AccordionId>("players");
  const [showThemeModal, setShowThemeModal] = useState(false);
  const { feltTheme, setFeltTheme, appTheme } = useFeltTheme();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
  }, []);

  const canStart = useMemo(() => playerAName.trim().length > 0 && playerBName.trim().length > 0, [
    playerAName,
    playerBName,
  ]);

  const previewNames = useMemo(() => {
    const aName = playerAName.trim() || "Player A";
    const bName = playerBName.trim() || "Player B";
    return { aName, bName };
  }, [playerAName, playerBName]);

  const previewMatch = useMemo(
    () =>
      createMatch({
        playerAName: previewNames.aName,
        playerBName: previewNames.bName,
        skillLevelA,
        skillLevelB,
        breaksFirst,
      }),
    [previewNames, skillLevelA, skillLevelB, breaksFirst],
  );

  const raceLabel = `${previewMatch.pointsToWinA}-${previewMatch.pointsToWinB}`;
  const breakLabel = breaksFirst === "A" ? previewNames.aName : previewNames.bName;

  const toggleSection = (section: AccordionId) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedSection((prev) => (prev === section ? null : section));
  };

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

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: START_BAR_HEIGHT + insets.bottom + 16 },
        ]}
      >
        <View
          style={[
            styles.headerCard,
            { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
          ]}
        >
          <Text style={styles.headerTitle}>New Match</Text>
          <Text style={styles.headerSubtitle}>Quick setup - you can change this anytime</Text>
          <View style={styles.chipRow}>
            <View style={styles.chip}>
              <Text style={styles.chipText}>Race: {raceLabel}</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipText}>Felt: {feltTheme.name}</Text>
            </View>
            <View style={styles.chip}>
              <Text style={styles.chipText}>Break: {breakLabel}</Text>
            </View>
          </View>
        </View>

        <AccordionCard
          title="Players"
          expanded={expandedSection === "players"}
          onToggle={() => toggleSection("players")}
          cardStyle={{
            backgroundColor: appTheme.colors.card,
            borderColor: appTheme.colors.cardBorder,
          }}
        >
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
          <View style={styles.divider} />
          <Text style={styles.subLabel}>Player A skill</Text>
          <View style={styles.skillPillRow}>
            {skillLevels.map((level) => (
              <Pressable
                key={`a-${level}`}
                onPress={() => setSkillLevelA(level)}
                style={[
                  styles.skillPill,
                  skillLevelA === level && styles.skillPillActive,
                ]}
              >
                <Text style={styles.skillPillText}>{level}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={[styles.subLabel, styles.subLabelSpacing]}>Player B skill</Text>
          <View style={styles.skillPillRow}>
            {skillLevels.map((level) => (
              <Pressable
                key={`b-${level}`}
                onPress={() => setSkillLevelB(level)}
                style={[
                  styles.skillPill,
                  skillLevelB === level && styles.skillPillActive,
                ]}
              >
                <Text style={styles.skillPillText}>{level}</Text>
              </Pressable>
            ))}
          </View>
        </AccordionCard>

        <AccordionCard
          title="Match Settings"
          expanded={expandedSection === "settings"}
          onToggle={() => toggleSection("settings")}
          preview={`${feltTheme.name} - ${breakLabel} breaks`}
          cardStyle={{
            backgroundColor: appTheme.colors.card,
            borderColor: appTheme.colors.cardBorder,
          }}
        >
          <Text style={styles.subLabel}>Felt theme</Text>
          <Pressable style={styles.selectRow} onPress={() => setShowThemeModal(true)}>
            <View style={styles.selectLeft}>
              <View style={[styles.themeSwatch, { backgroundColor: feltTheme.background }]}>
                <View style={[styles.themeSwatchAccent, { backgroundColor: feltTheme.background2 }]} />
              </View>
              <Text style={styles.selectValue}>{feltTheme.name}</Text>
            </View>
            <Text style={styles.chevron}>{">"}</Text>
          </Pressable>

          <View style={styles.divider} />

          <Text style={styles.subLabel}>Breaks first</Text>
          <View style={styles.segmentRow}>
            <Pressable
              onPress={() => setBreaksFirst("A")}
              style={[
                styles.segmentButton,
                breaksFirst === "A" && styles.segmentButtonActive,
              ]}
            >
              <Text style={styles.segmentText}>{previewNames.aName}</Text>
            </Pressable>
            <Pressable
              onPress={() => setBreaksFirst("B")}
              style={[
                styles.segmentButton,
                breaksFirst === "B" && styles.segmentButtonActive,
              ]}
            >
              <Text style={styles.segmentText}>{previewNames.bName}</Text>
            </Pressable>
          </View>
        </AccordionCard>
      </ScrollView>

      <View
        style={[
          styles.startBar,
          {
            height: START_BAR_HEIGHT + insets.bottom,
            paddingBottom: insets.bottom,
            backgroundColor: appTheme.colors.background2,
            borderTopColor: appTheme.colors.cardBorder,
          },
        ]}
      >
        <View style={[styles.startBarInner, { height: START_BAR_HEIGHT }]}>
          <Text style={styles.helperText}>Defaults are set - you can start now.</Text>
          <Pressable
            onPress={startMatch}
            style={[styles.startButton, !canStart && styles.startButtonDisabled]}
            disabled={!canStart}
          >
            <Text style={styles.startButtonText}>Start Match</Text>
          </Pressable>
        </View>
      </View>

      <Modal transparent visible={showThemeModal} animationType="slide">
        <Pressable style={styles.sheetBackdrop} onPress={() => setShowThemeModal(false)}>
          <Pressable
            style={[
              styles.sheet,
              {
                backgroundColor: appTheme.colors.card,
                borderColor: appTheme.colors.cardBorder,
                paddingBottom: Math.max(insets.bottom, 12),
              },
            ]}
            onPress={() => null}
          >
            <Text style={styles.sheetTitle}>Felt Theme</Text>
            {FELT_THEMES.map((theme) => {
              const selected = theme.id === feltTheme.id;
              return (
                <Pressable
                  key={theme.id}
                  style={[styles.sheetRow, selected && styles.sheetRowActive]}
                  onPress={() => {
                    setFeltTheme(theme);
                    setShowThemeModal(false);
                  }}
                >
                  <View style={[styles.themeSwatch, { backgroundColor: theme.background }]}>
                    <View style={[styles.themeSwatchAccent, { backgroundColor: theme.background2 }]} />
                  </View>
                  <Text style={styles.sheetRowText}>{theme.name}</Text>
                  {selected && <Text style={styles.checkMark}>OK</Text>}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  headerCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  headerTitle: {
    color: "#f2f5f7",
    fontSize: 20,
    fontWeight: "700",
  },
  headerSubtitle: {
    color: "#9aa7b5",
    fontSize: 12,
    marginTop: 4,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  chipText: {
    color: "#c6d0db",
    fontSize: 11,
    fontWeight: "600",
  },
  card: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    color: "#f2f5f7",
    fontSize: 16,
    fontWeight: "700",
  },
  cardPreview: {
    color: "#9aa7b5",
    fontSize: 12,
    marginTop: 4,
  },
  cardChevron: {
    color: "#9aa7b5",
    fontSize: 20,
    paddingLeft: 12,
  },
  cardContent: {
    marginTop: 12,
    gap: 12,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    color: "#9aa7b5",
    fontSize: 13,
  },
  subLabel: {
    color: "#9aa7b5",
    fontSize: 12,
  },
  subLabelSpacing: {
    marginTop: 8,
  },
  input: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    color: "#f2f5f7",
    fontSize: 15,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  skillPillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  skillPill: {
    minWidth: 28,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
  },
  skillPillActive: {
    backgroundColor: "rgba(77,163,255,0.2)",
    borderColor: "rgba(77,163,255,0.6)",
  },
  skillPillText: {
    color: "#f2f5f7",
    fontWeight: "600",
    fontSize: 12,
  },
  selectRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  selectLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  selectValue: {
    color: "#f2f5f7",
    fontSize: 14,
    fontWeight: "600",
  },
  chevron: {
    color: "#9aa7b5",
    fontSize: 20,
  },
  segmentRow: {
    flexDirection: "row",
    gap: 8,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
  },
  segmentButtonActive: {
    borderColor: "rgba(77,163,255,0.6)",
    backgroundColor: "rgba(77,163,255,0.2)",
  },
  segmentText: {
    color: "#f2f5f7",
    fontWeight: "600",
    fontSize: 13,
  },
  startBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -3 },
    elevation: 12,
    zIndex: 20,
  },
  startBarInner: {
    justifyContent: "center",
    gap: 8,
  },
  helperText: {
    color: "#9aa7b5",
    fontSize: 12,
    textAlign: "center",
  },
  startButton: {
    paddingVertical: 14,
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
  sheetBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 16,
    borderWidth: 1,
  },
  sheetTitle: {
    color: "#f2f5f7",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  sheetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    marginBottom: 10,
  },
  sheetRowActive: {
    borderColor: "rgba(77,163,255,0.6)",
    backgroundColor: "rgba(77,163,255,0.12)",
  },
  sheetRowText: {
    color: "#f2f5f7",
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  checkMark: {
    color: "#4da3ff",
    fontSize: 16,
    fontWeight: "700",
  },
  themeSwatch: {
    width: 36,
    height: 24,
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
});
