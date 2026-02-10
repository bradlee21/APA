import { useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import {
  confirmRack,
  foul,
  getRackSummary,
  miss,
  markDeadBall,
  pocketBall,
  toggleSafety,
  undo,
  type BallNumber,
  type MatchState,
} from "../engine/apa9";
import type { RootStackParamList } from "../types/navigation";
import BilliardBall from "../components/BilliardBall";
import { deriveInningRows, type InningRow } from "../utils/deriveInnings";
import { useFeltTheme } from "../ui/FeltThemeProvider";
import FeltBackground from "../ui/FeltBackground";

type Props = NativeStackScreenProps<RootStackParamList, "LiveMatch">;

const ballNumbers: BallNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function LiveMatchScreen({ navigation, route }: Props) {
  const [state, setState] = useState<MatchState>(route.params.matchState);
  const [error, setError] = useState<string | null>(null);
  const [deadMode, setDeadMode] = useState(false);
  const [showMatchEndModal, setShowMatchEndModal] = useState(false);
  const longPressHandledRef = useRef(false);
  const logListRef = useRef<FlatList<InningRow>>(null);
  const isLogNearBottomRef = useRef(true);
  const insets = useSafeAreaInsets();
  const ACTION_BAR_HEIGHT = 72;
  const bottomInset = Math.max(insets.bottom, 12);
  const { appTheme } = useFeltTheme();

  useEffect(() => {
    setState(route.params.matchState);
  }, [route.params.matchState]);

  useEffect(() => {
    if (state.matchEnded) {
      setShowMatchEndModal(true);
    } else {
      setShowMatchEndModal(false);
    }
  }, [state.matchEnded]);

  useEffect(() => {
    if (state.rack.rackEnded) {
      setDeadMode(false);
    }
  }, [state.rack.rackEnded]);

  const summary = useMemo(() => getRackSummary(state), [state]);
  const inningRows = useMemo(() => deriveInningRows(state), [state]);
  const latestOpenRowIndex = useMemo(() => {
    let index = -1;
    inningRows.forEach((row, idx) => {
      if (row.endedBy === undefined) index = idx;
    });
    return index;
  }, [inningRows]);

  const handleLogScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const distanceFromBottom = contentSize.height - (contentOffset.y + layoutMeasurement.height);
    isLogNearBottomRef.current = distanceFromBottom < 80;
  };

  const handleLogContentSizeChange = () => {
    if (isLogNearBottomRef.current) {
      logListRef.current?.scrollToEnd({ animated: true });
    }
  };

  useEffect(() => {
    if (inningRows.length === 0) return;
    if (isLogNearBottomRef.current) {
      logListRef.current?.scrollToEnd({ animated: true });
    }
  }, [inningRows.length]);

  const safeUpdate = (updater: (prev: MatchState) => MatchState) => {
    try {
      setState((prev) => updater(prev));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid action.");
    }
  };

  const handleBallPress = (ball: BallNumber) => {
    if (longPressHandledRef.current) {
      longPressHandledRef.current = false;
      return;
    }
    try {
      if (deadMode) {
        setState((prev) => markDeadBall(prev, ball));
        setDeadMode(false);
      } else {
        setState((prev) => pocketBall(prev, ball));
      }
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid action.");
    }
  };

  const handleBallLongPress = (ball: BallNumber) => {
    try {
      longPressHandledRef.current = true;
      setState((prev) => markDeadBall(prev, ball));
      setDeadMode(false);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid action.");
    }
  };

  const playerAName = state.config.playerAName?.trim() || "Player A";
  const playerBName = state.config.playerBName?.trim() || "Player B";
  const winnerName =
    state.totals.totalPointsA >= state.pointsToWinA ? playerAName : playerBName;
  const isShooterA = state.currentShooter === "A";
  const isShooterB = state.currentShooter === "B";
  const currentInningKey = `${state.rackNumber}:${state.innings + 1}`;
  const safetyForInning = state.safetyMarks[currentInningKey];
  const safetyActive = !!safetyForInning?.[state.currentShooter];

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.container, { backgroundColor: appTheme.colors.background }]}
    >
      <FeltBackground />

      <View
        style={[
          styles.content,
          { paddingBottom: ACTION_BAR_HEIGHT + bottomInset + 16 },
        ]}
      >
        <View
          style={[
            styles.scoreboardCard,
            { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
          ]}
        >
          <View style={styles.scoreboardRow}>
            <View style={[styles.scoreColumn, isShooterA && styles.scoreColumnActive]}>
              <Text style={styles.scoreName}>{playerAName}</Text>
              <View style={styles.atTableSlot}>
                {isShooterA && (
                  <View style={styles.atTablePill}>
                    <Text style={styles.atTableText}>At table</Text>
                  </View>
                )}
              </View>
              <Text style={styles.scoreGoal}>Goal {state.pointsToWinA}</Text>
              <Text style={styles.scoreSub}>Safeties: {state.safetiesA}</Text>
              <Text style={styles.scoreValue}>{state.totals.totalPointsA}</Text>
            </View>
            <View style={[styles.scoreDivider, { backgroundColor: appTheme.colors.cardBorder }]} />
            <View style={[styles.scoreColumn, isShooterB && styles.scoreColumnActive]}>
              <Text style={styles.scoreName}>{playerBName}</Text>
              <View style={styles.atTableSlot}>
                {isShooterB && (
                  <View style={styles.atTablePill}>
                    <Text style={styles.atTableText}>At table</Text>
                  </View>
                )}
              </View>
              <Text style={styles.scoreGoal}>Goal {state.pointsToWinB}</Text>
              <Text style={styles.scoreSub}>Safeties: {state.safetiesB}</Text>
              <Text style={styles.scoreValue}>{state.totals.totalPointsB}</Text>
            </View>
          </View>
          <View style={styles.statsInlineRow}>
            <Text style={styles.statsInlineText}>
              Rack {state.rackNumber} - Inning {state.innings} - Dead {summary.dead}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Innings</Text>
        <View
          style={[
            styles.logCard,
            { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
            styles.logCardFill,
          ]}
        >
          <View style={styles.logHeaderRow}>
            <Text style={styles.logHeaderText}>{playerAName}</Text>
            <Text style={[styles.logHeaderText, styles.logHeaderCenter]}>INNINGS</Text>
            <Text style={[styles.logHeaderText, styles.logHeaderRight]}>{playerBName}</Text>
          </View>
          <FlatList
            ref={logListRef}
            style={styles.logList}
            contentContainerStyle={styles.logContent}
            data={inningRows}
            keyExtractor={(row, index) => `${row.rackNumber}-${row.inningNumber}-${index}`}
            onScroll={handleLogScroll}
            scrollEventThrottle={16}
            onContentSizeChange={handleLogContentSizeChange}
            ListEmptyComponent={
              <View style={styles.logEmpty}>
                <Text style={styles.logEmptyText}>
                  No innings yet - start by selecting the breaking player.
                </Text>
              </View>
            }
            renderItem={({ item: row, index }) => {
              const isLatestOpen = index === latestOpenRowIndex;
              const showLeftIndicator =
                isLatestOpen && row.endedBy === undefined && state.currentShooter === "A";
              const showRightIndicator =
                isLatestOpen && row.endedBy === undefined && state.currentShooter === "B";
              const showInProgress = isLatestOpen && row.endedBy === undefined;
              const aBalls = row.topPlayerId === "A" ? row.topBalls : row.bottomBalls;
              const bBalls = row.topPlayerId === "A" ? row.bottomBalls : row.topBalls;
              const metaParts = [`Rack ${row.rackNumber}`];
              if (row.breakInning) metaParts.push("Break");
              if (row.safety) metaParts.push("Safety");
              if (row.endedBy === "MISS") metaParts.push("Miss");
              if (row.endedBy === "FOUL") metaParts.push("Foul");
              if (row.endedBy === "RACK_END") metaParts.push("Rack ended");
              if (row.endedBy === "RACK_END" && row.autoDeadCount && row.autoDeadCount > 0) {
                metaParts.push(`Auto-dead +${row.autoDeadCount}`);
              }
              if (showInProgress) metaParts.push("In progress");
              const metaLine = metaParts.join(" - ");
              return (
                <View>
                  <View style={styles.logRow}>
                    <View style={styles.logLaneLeft}>
                      {showLeftIndicator && <View style={styles.atTableDot} />}
                      {aBalls.length === 0 ? (
                        <Text style={styles.lanePlaceholder}>-</Text>
                      ) : (
                        <>
                          {aBalls.slice(0, 5).map((ball, idx) => (
                            <View key={`${row.inningNumber}-top-${ball}-${idx}`} style={styles.logBall}>
                              <BilliardBall number={ball} size={18} interactive={false} />
                            </View>
                          ))}
                          {aBalls.length > 5 && (
                            <View style={styles.laneOverflowChip}>
                              <Text style={styles.laneOverflowText}>+{aBalls.length - 5}</Text>
                            </View>
                          )}
                        </>
                      )}
                    </View>
                    <View style={styles.logCenter}>
                      <Text style={styles.logInningTitle}>Inning {row.inningNumber}</Text>
                      <Text style={styles.logMetaLine} numberOfLines={1} ellipsizeMode="tail">
                        {metaLine}
                      </Text>
                    </View>
                    <View style={styles.logLaneRight}>
                      {bBalls.length === 0 ? (
                        <Text style={styles.lanePlaceholder}>-</Text>
                      ) : (
                        <>
                          {bBalls.slice(0, 5).map((ball, idx) => (
                            <View key={`${row.inningNumber}-bot-${ball}-${idx}`} style={styles.logBall}>
                              <BilliardBall number={ball} size={18} interactive={false} />
                            </View>
                          ))}
                          {bBalls.length > 5 && (
                            <View style={styles.laneOverflowChip}>
                              <Text style={styles.laneOverflowText}>+{bBalls.length - 5}</Text>
                            </View>
                          )}
                        </>
                      )}
                      {showRightIndicator && <View style={styles.atTableDot} />}
                    </View>
                  </View>
                  {index < inningRows.length - 1 && <View style={styles.logDivider} />}
                </View>
              );
            }}
          />
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <Text style={styles.sectionTitle}>Pocketed Balls</Text>
        <View style={styles.ballGrid}>
          {ballNumbers.map((ball) => {
            const status = state.rack.ballStatus[ball];
            const isDead = status === "dead";
            const unavailable = status !== "available";
            return (
              <View
                key={ball}
                style={[styles.ballCell, isDead && styles.ballCellHidden]}
                pointerEvents={isDead ? "none" : "auto"}
              >
                <BilliardBall
                  number={ball}
                  disabled={unavailable}
                  onPress={isDead ? undefined : () => handleBallPress(ball)}
                  onLongPress={isDead ? undefined : () => handleBallLongPress(ball)}
                  size={64}
                />
              </View>
            );
          })}
        </View>
      </View>

      {!state.rack.rackEnded && !state.matchEnded && (
        <View
          style={[
            styles.actionBar,
            {
              paddingBottom: bottomInset,
              height: ACTION_BAR_HEIGHT + bottomInset,
              backgroundColor: appTheme.colors.background2,
              borderTopColor: appTheme.colors.cardBorder,
            },
          ]}
        >
          <View style={[styles.actionBarRow, { height: ACTION_BAR_HEIGHT }]}>
            <Pressable style={styles.actionBarButton} onPress={() => safeUpdate(miss)}>
              <Text style={styles.actionBarText}>Miss</Text>
            </Pressable>
            <Pressable style={styles.actionBarButton} onPress={() => safeUpdate(foul)}>
              <Text style={styles.actionBarText}>Foul</Text>
            </Pressable>
            <Pressable
              style={[styles.actionBarButton, safetyActive && styles.actionBarButtonActive]}
              onPress={() => safeUpdate(toggleSafety)}
            >
              <Text style={[styles.actionBarText, safetyActive && styles.actionBarTextActive]}>
                Safety
              </Text>
            </Pressable>
            <Pressable
              style={[styles.actionBarButton, deadMode && styles.actionBarButtonActive]}
              onPress={() => setDeadMode((prev) => !prev)}
            >
              <Text style={[styles.actionBarText, deadMode && styles.actionBarTextActive]}>
                Dead
              </Text>
            </Pressable>
            <Pressable style={styles.actionBarButton} onPress={() => safeUpdate(undo)}>
              <Text style={styles.actionBarText}>Undo</Text>
            </Pressable>
          </View>
        </View>
      )}

      <Modal transparent visible={state.rack.rackEnded && !state.matchEnded} animationType="slide">
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
            ]}
          >
            <Text style={styles.modalTitle}>Rack Complete</Text>
            <Text style={styles.modalText}>{playerAName}: {summary.rackA}</Text>
            <Text style={styles.modalText}>{playerBName}: {summary.rackB}</Text>
            <Text style={styles.modalText}>Dead: {summary.dead}</Text>
            <Text style={styles.modalText}>Total: {summary.total} / 10</Text>
            {!summary.isValid && (
              <Text style={styles.modalWarning}>Rack total must equal 10 to continue.</Text>
            )}
            <View style={styles.modalActions}>
              <View style={styles.modalUndoWrap}>
                <Pressable style={styles.modalSecondaryButton} onPress={() => safeUpdate(undo)}>
                  <Text style={styles.modalSecondaryText}>Undo</Text>
                </Pressable>
              </View>
              <View style={styles.modalNextWrap}>
                <Pressable
                  style={[styles.modalButton, !summary.isValid && styles.modalButtonDisabled]}
                  onPress={() => safeUpdate(confirmRack)}
                  disabled={!summary.isValid}
                >
                  <Text style={styles.modalButtonText}>Next Rack</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={state.matchEnded && showMatchEndModal} animationType="fade">
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: appTheme.colors.card, borderColor: appTheme.colors.cardBorder },
            ]}
          >
            <Text style={styles.modalTitle}>Match Complete</Text>
            <Text style={styles.modalText}>Winner: {winnerName}</Text>
            <Text style={styles.modalText}>
              {playerAName}: {state.totals.totalPointsA} / {state.pointsToWinA}
            </Text>
            <Text style={styles.modalText}>
              {playerBName}: {state.totals.totalPointsB} / {state.pointsToWinB}
            </Text>
            <View style={styles.modalActions}>
              <View style={styles.modalUndoWrap}>
                <Pressable style={styles.modalSecondaryButton} onPress={() => safeUpdate(undo)}>
                  <Text style={styles.modalSecondaryText}>Undo</Text>
                </Pressable>
              </View>
              <View style={styles.modalNextWrap}>
                <Pressable
                  style={styles.modalButton}
                  onPress={() => {
                    setShowMatchEndModal(false);
                    navigation.replace("Summary", { finalState: state });
                  }}
                >
                  <Text style={styles.modalButtonText}>Game Summary</Text>
                </Pressable>
              </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  sectionTitle: {
    color: "#f2f5f7",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 14,
    marginBottom: 10,
  },
  scoreboardCard: {
    backgroundColor: "#121a22",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#1f2a36",
  },
  scoreboardRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  scoreColumn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "transparent",
  },
  scoreColumnActive: {
    backgroundColor: "rgba(77,163,255,0.12)",
    borderColor: "rgba(77,163,255,0.4)",
    shadowColor: "#4da3ff",
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  scoreDivider: {
    width: 1,
    alignSelf: "stretch",
    marginHorizontal: 12,
    backgroundColor: "#1f2a36",
  },
  scoreName: {
    color: "#9aa7b5",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  scoreValue: {
    color: "#f2f5f7",
    fontSize: 50,
    lineHeight: 56,
    fontWeight: "700",
    marginTop: 4,
    textAlign: "center",
    includeFontPadding: false,
  },
  scoreGoal: {
    color: "#9aa7b5",
    fontSize: 11,
    marginTop: 6,
  },
  scoreSub: {
    color: "#9aa7b5",
    fontSize: 11,
    marginTop: 4,
  },
  atTableSlot: {
    marginTop: 6,
    minHeight: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  atTablePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: "rgba(77,163,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(77,163,255,0.4)",
  },
  atTableText: {
    color: "#cce6ff",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  statsInlineRow: {
    marginTop: 10,
    alignItems: "center",
  },
  statsInlineText: {
    color: "#9aa7b5",
    fontSize: 12,
    letterSpacing: 0.2,
  },
  logHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 6,
  },
  logHeaderText: {
    flex: 1,
    color: "#7f8c9b",
    fontSize: 11,
  },
  logHeaderCenter: {
    flex: 0,
    width: 88,
    textAlign: "center",
    letterSpacing: 1.2,
  },
  logHeaderRight: {
    textAlign: "right",
  },
  logCard: {
    backgroundColor: "#121a22",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#1f2a36",
    paddingVertical: 6,
  },
  logCardFill: {
    flex: 1,
    minHeight: 0,
  },
  logList: {
    flex: 1,
  },
  logContent: {
    paddingBottom: 12,
  },
  logRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  logDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginHorizontal: 12,
  },
  logLaneLeft: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    gap: 6,
    alignItems: "center",
  },
  logLaneRight: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: 6,
    alignItems: "center",
  },
  logCenter: {
    width: 96,
    alignItems: "center",
    justifyContent: "center",
  },
  logInningTitle: {
    color: "#f2f5f7",
    fontSize: 14,
    fontWeight: "700",
  },
  logMetaLine: {
    color: "#9aa7b5",
    fontSize: 12,
    opacity: 0.8,
    textAlign: "center",
    marginTop: 2,
  },
  logBall: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  lanePlaceholder: {
    color: "#445262",
    fontSize: 16,
  },
  laneOverflowChip: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  laneOverflowText: {
    color: "#a9b4c1",
    fontSize: 11,
    fontWeight: "600",
  },
  atTableDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: "#4da3ff",
    shadowColor: "#4da3ff",
    shadowOpacity: 0.8,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  logEmpty: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  logEmptyText: {
    color: "#6f7c8a",
    fontSize: 12,
    textAlign: "center",
  },
  errorText: {
    marginTop: 12,
    color: "#ff8b8b",
  },
  ballGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    justifyContent: "space-between",
  },
  ballCell: {
    width: "30%",
    alignItems: "center",
  },
  ballCellHidden: {
    opacity: 0,
  },
  actionBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    backgroundColor: "#10161d",
    borderTopWidth: 1,
    borderTopColor: "#1f2a36",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: -3 },
    elevation: 20,
    zIndex: 50,
  },
  actionBarRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  actionBarButton: {
    flex: 1,
    paddingVertical: 14,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: "#233142",
    alignItems: "center",
    justifyContent: "center",
  },
  actionBarText: {
    color: "#f2f5f7",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  actionBarButtonActive: {
    backgroundColor: "#3a4b5f",
    borderWidth: 1,
    borderColor: "#4da3ff",
  },
  actionBarTextActive: {
    color: "#d6eaff",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: "#121a22",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#1f2a36",
  },
  modalTitle: {
    color: "#f2f5f7",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
  },
  modalText: {
    color: "#c6d0db",
    marginBottom: 4,
  },
  modalWarning: {
    color: "#ff8b8b",
    marginTop: 8,
  },
  modalButton: {
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#4da3ff",
    alignItems: "center",
  },
  modalButtonDisabled: {
    backgroundColor: "#2b3a4b",
  },
  modalButtonText: {
    color: "#0b0f14",
    fontSize: 16,
    fontWeight: "700",
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  modalUndoWrap: {
    flex: 0.4,
  },
  modalNextWrap: {
    flex: 0.6,
  },
  modalSecondaryButton: {
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#233142",
    alignItems: "center",
  },
  modalSecondaryText: {
    color: "#f2f5f7",
    fontSize: 16,
    fontWeight: "700",
  },
});
