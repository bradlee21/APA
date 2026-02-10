import { useMemo, useState } from "react";
import { Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { createMatch } from "../engine/apa9";
import { getApaTeamScore } from "../utils/apaTeamScore";
import { deriveInningRows } from "../utils/deriveInnings";
import type { RootStackParamList } from "../types/navigation";
import { useFeltTheme } from "../ui/FeltThemeProvider";
import FeltBackground from "../ui/FeltBackground";

type Props = NativeStackScreenProps<RootStackParamList, "Summary">;

const ballNumbers = [1, 2, 3, 4, 5, 6, 7, 8];

export default function SummaryScreen({ navigation, route }: Props) {
  const { finalState } = route.params;
  const { appTheme } = useFeltTheme();
  const insets = useSafeAreaInsets();
  const [showRematchModal, setShowRematchModal] = useState(false);
  const [breaksFirst, setBreaksFirst] = useState(finalState.config.breaksFirst);

  const playerAName = finalState.config.playerAName?.trim() || "Player A";
  const playerBName = finalState.config.playerBName?.trim() || "Player B";
  const playerAScore = finalState.totals.totalPointsA;
  const playerBScore = finalState.totals.totalPointsB;

  const winnerId = playerAScore >= finalState.pointsToWinA ? "A" : "B";
  const winnerName = winnerId === "A" ? playerAName : playerBName;
  const winnerScore = winnerId === "A" ? playerAScore : playerBScore;
  const loserScore = winnerId === "A" ? playerBScore : playerAScore;
  const loserSkill = winnerId === "A" ? finalState.config.skillLevelB : finalState.config.skillLevelA;
  const loserPoints = winnerId === "A" ? playerBScore : playerAScore;
  const teamScore = getApaTeamScore(loserSkill, loserPoints);

  const progressA =
    finalState.pointsToWinA > 0 ? Math.min(1, playerAScore / finalState.pointsToWinA) : 0;
  const progressB =
    finalState.pointsToWinB > 0 ? Math.min(1, playerBScore / finalState.pointsToWinB) : 0;

  const stats = useMemo(() => {
    const timeline = [...finalState.history, finalState];
    const racksPlayed = new Set(
      timeline
        .map((snap) => snap.rackNumber)
        .filter((value) => Number.isFinite(value) && (value as number) > 0),
    ).size;

    const foulCount = timeline.filter((snap) => snap.lastEventType === "FOUL").length;
    const nineBallCount = timeline.filter(
      (snap) => snap.lastEventType === "POCKET" && snap.lastEventBall === 9,
    ).length;

    let deadTotal = 0;
    let currentRack = Number.isFinite(timeline[0]?.rackNumber) ? timeline[0].rackNumber : 1;
    let available = new Set(ballNumbers);

    for (let i = 1; i < timeline.length; i += 1) {
      const snap = timeline[i];
      const rackNumber = Number.isFinite(snap.rackNumber) ? snap.rackNumber : currentRack;
      if (rackNumber !== currentRack) {
        currentRack = rackNumber;
        available = new Set(ballNumbers);
      }
      if (snap.lastEventType === "DEAD" && snap.lastEventBall && snap.lastEventBall !== 9) {
        if (available.has(snap.lastEventBall)) {
          available.delete(snap.lastEventBall);
          deadTotal += 1;
        }
      }
      if (snap.lastEventType === "POCKET" && snap.lastEventBall) {
        if (snap.lastEventBall === 9) {
          deadTotal += available.size;
          available.clear();
        } else {
          available.delete(snap.lastEventBall);
        }
      }
    }

    return {
      racksPlayed,
      foulCount,
      nineBallCount,
      deadTotal,
    };
  }, [finalState]);

  const inningRows = useMemo(() => deriveInningRows(finalState), [finalState]);

  const formatValue = (value: number | undefined | null) =>
    Number.isFinite(value) ? String(value) : "-";

  const handleRematch = () => {
    setShowRematchModal(true);
  };

  const handleStartRematch = () => {
    const matchState = createMatch({ ...finalState.config, breaksFirst });
    setShowRematchModal(false);
    navigation.replace("LiveMatch", { matchState });
  };

  const handleNewMatch = () => {
    navigation.reset({ index: 0, routes: [{ name: "Setup" }] });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: appTheme.colors.background }]}>
      <FeltBackground />
      <View style={styles.body}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View
            style={[
              styles.heroCard,
              { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
            ]}
          >
            <Text style={styles.heroLabel}>Winner</Text>
            <Text style={styles.heroName}>{winnerName}</Text>
            <Text style={styles.heroScore}>
              {winnerScore} - {loserScore}
            </Text>
            <Text style={styles.heroTeamScore}>
              Team score: {teamScore.winner}-{teamScore.loser}
            </Text>
            <Text style={styles.heroMeta} numberOfLines={1} ellipsizeMode="tail">
              Race A {finalState.pointsToWinA} / B {finalState.pointsToWinB} - Innings{" "}
              {formatValue(finalState.innings)} - Racks {formatValue(stats.racksPlayed)}
            </Text>
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
            ]}
          >
            <Text style={styles.cardTitle}>Goal Progress</Text>
            <View style={styles.progressRow}>
              <View style={styles.progressColumn}>
                <Text style={styles.progressName}>{playerAName}</Text>
                <Text style={styles.progressValue}>
                  {playerAScore} / {finalState.pointsToWinA}
                </Text>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${progressA * 100}%` }]} />
                </View>
              </View>
              <View style={styles.progressColumn}>
                <Text style={styles.progressName}>{playerBName}</Text>
                <Text style={styles.progressValue}>
                  {playerBScore} / {finalState.pointsToWinB}
                </Text>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${progressB * 100}%` }]} />
                </View>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
            ]}
          >
            <Text style={styles.cardTitle}>Key Stats</Text>
            <View style={styles.statsGrid}>
              {[
                { label: "Innings", value: formatValue(finalState.innings) },
                { label: "Racks", value: formatValue(stats.racksPlayed) },
                { label: "Dead Balls", value: formatValue(stats.deadTotal) },
                { label: "Fouls", value: formatValue(stats.foulCount) },
                { label: "9-Balls", value: formatValue(stats.nineBallCount) },
                { label: "Breaks", value: formatValue(stats.racksPlayed) },
                { label: `${playerAName} Safeties`, value: formatValue(finalState.safetiesA) },
                { label: `${playerBName} Safeties`, value: formatValue(finalState.safetiesB) },
              ].map((item) => (
                <View key={item.label} style={styles.statTile}>
                  <Text style={styles.statLabel}>{item.label}</Text>
                  <Text style={styles.statValue}>{item.value}</Text>
                </View>
              ))}
            </View>
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
            ]}
          >
            <Text style={styles.cardTitle}>Innings Recap</Text>
            {inningRows.length === 0 ? (
              <Text style={styles.emptyText}>-</Text>
            ) : (
              <ScrollView
                style={styles.inningsList}
                contentContainerStyle={styles.inningsListContent}
                nestedScrollEnabled
              >
                {inningRows.map((row) => {
                  const aCount = row.topPlayerId === "A" ? row.topBalls.length : row.bottomBalls.length;
                  const bCount = row.topPlayerId === "A" ? row.bottomBalls.length : row.topBalls.length;
                  const metaParts = [`Rack ${row.rackNumber}`];
                  if (row.breakInning) metaParts.push("Break");
                  if (row.endedBy === "FOUL") metaParts.push("Foul");
                  if (row.endedBy === "MISS") metaParts.push("Miss");
                  if (row.endedBy === "RACK_END") metaParts.push("Rack ended");
                  const meta = metaParts.join(" - ");
                  return (
                    <View key={`${row.rackNumber}-${row.inningNumber}`} style={styles.inningRow}>
                      <View style={styles.inningRowLeft}>
                        <Text style={styles.inningRowTitle}>Inning {row.inningNumber}</Text>
                        <Text style={styles.inningRowMeta} numberOfLines={1} ellipsizeMode="tail">
                          {meta}
                        </Text>
                      </View>
                      <View style={styles.inningRowRight}>
                        <Text style={styles.inningRowCount}>
                          {playerAName}: {aCount}
                        </Text>
                        <Text style={styles.inningRowCount}>
                          {playerBName}: {bCount}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            )}
          </View>
        </ScrollView>
      </View>

      <View style={[styles.actions, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Pressable style={styles.primaryButton} onPress={handleRematch}>
          <Text style={styles.primaryButtonText}>Rematch</Text>
        </Pressable>
        <Pressable
          style={[styles.secondaryButton, { backgroundColor: appTheme.colors.card }]}
          onPress={handleNewMatch}
        >
          <Text style={styles.secondaryButtonText}>New Match</Text>
        </Pressable>
      </View>

      <Modal transparent visible={showRematchModal} animationType="fade">
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
            ]}
          >
            <Text style={styles.modalTitle}>Who breaks first?</Text>
            <View style={styles.breakerRow}>
              <Pressable
                style={[styles.breakerOption, breaksFirst === "A" && styles.breakerOptionActive]}
                onPress={() => setBreaksFirst("A")}
              >
                <Text style={styles.breakerOptionText}>{playerAName}</Text>
              </Pressable>
              <Pressable
                style={[styles.breakerOption, breaksFirst === "B" && styles.breakerOptionActive]}
                onPress={() => setBreaksFirst("B")}
              >
                <Text style={styles.breakerOptionText}>{playerBName}</Text>
              </Pressable>
            </View>
            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalSecondaryButton, { backgroundColor: appTheme.colors.background2 }]}
                onPress={() => setShowRematchModal(false)}
              >
                <Text style={styles.modalSecondaryText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalPrimaryButton} onPress={handleStartRematch}>
                <Text style={styles.modalPrimaryText}>Start Rematch</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 12,
  },
  heroCard: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
  },
  heroLabel: {
    color: "#9aa7b5",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1.4,
    marginBottom: 6,
  },
  heroName: {
    color: "#f2f5f7",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 6,
  },
  heroScore: {
    color: "#f2f5f7",
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 8,
  },
  heroTeamScore: {
    color: "#9aa7b5",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },
  heroMeta: {
    color: "#9aa7b5",
    fontSize: 12,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  cardTitle: {
    color: "#f2f5f7",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },
  progressRow: {
    flexDirection: "row",
    gap: 12,
  },
  progressColumn: {
    flex: 1,
    gap: 6,
  },
  progressName: {
    color: "#9aa7b5",
    fontSize: 12,
    fontWeight: "600",
  },
  progressValue: {
    color: "#f2f5f7",
    fontSize: 14,
    fontWeight: "600",
  },
  progressBar: {
    height: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.12)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4da3ff",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statTile: {
    width: "47%",
    borderRadius: 12,
    padding: 12,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  statLabel: {
    color: "#9aa7b5",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  statValue: {
    color: "#f2f5f7",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 6,
  },
  inningsList: {
    maxHeight: 140,
  },
  inningsListContent: {
    gap: 8,
  },
  inningRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  inningRowLeft: {
    flex: 1,
  },
  inningRowRight: {
    alignItems: "flex-end",
  },
  inningRowTitle: {
    color: "#f2f5f7",
    fontSize: 13,
    fontWeight: "700",
  },
  inningRowMeta: {
    color: "#9aa7b5",
    fontSize: 11,
    marginTop: 2,
  },
  inningRowCount: {
    color: "#c6d0db",
    fontSize: 11,
  },
  emptyText: {
    color: "#7f8c9b",
    fontSize: 12,
  },
  actions: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 12,
  },
  primaryButton: {
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: "#4da3ff",
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#0b0f14",
    fontSize: 16,
    fontWeight: "700",
  },
  secondaryButton: {
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: "#233142",
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#f2f5f7",
    fontSize: 16,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  modalTitle: {
    color: "#f2f5f7",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },
  breakerRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  breakerOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#233142",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  breakerOptionActive: {
    borderColor: "#4da3ff",
    backgroundColor: "rgba(77,163,255,0.2)",
  },
  breakerOptionText: {
    color: "#f2f5f7",
    fontSize: 14,
    fontWeight: "600",
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
  },
  modalSecondaryButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#233142",
  },
  modalSecondaryText: {
    color: "#f2f5f7",
    fontSize: 14,
    fontWeight: "700",
  },
  modalPrimaryButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#4da3ff",
  },
  modalPrimaryText: {
    color: "#0b0f14",
    fontSize: 14,
    fontWeight: "700",
  },
});
