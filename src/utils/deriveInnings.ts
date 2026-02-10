import type { BallNumber, EventType, MatchState } from "../engine/apa9";

export type InningRow = {
  inningNumber: number;
  rackNumber: number;
  topPlayerId: "A" | "B";
  bottomPlayerId: "A" | "B";
  topBalls: BallNumber[];
  bottomBalls: BallNumber[];
  complete: boolean;
  uiComplete: boolean;
  breakInning: boolean;
  safety?: boolean;
  safetyTop?: boolean;
  safetyBottom?: boolean;
  endedBy?: "MISS" | "FOUL" | "RACK_END";
  autoDeadCount?: number;
};

type MatchSnapshot = Omit<MatchState, "history">;

const ballNumbers: BallNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const rowHasContent = (row: InningRow) =>
  row.topBalls.length > 0 || row.bottomBalls.length > 0 || row.endedBy !== undefined;

const safeRackNumber = (value: number | undefined, fallback: number) =>
  Number.isFinite(value) && value > 0 ? value : fallback;

export const deriveInningRows = (state: MatchState): InningRow[] => {
  const { history, ...current } = state;
  const timeline: MatchSnapshot[] = [...history, current];
  if (timeline.length === 0) return [];

  const topId = state.config.breaksFirst;
  const bottomId = topId === "A" ? "B" : "A";

  let rackNumber = safeRackNumber(timeline[0].rackNumber, 1);
  let inningNumber = 1;

  let availableSet = new Set<BallNumber>([1, 2, 3, 4, 5, 6, 7, 8]);
  const seenRacks = new Set<number>([rackNumber]);

  let currentRow: InningRow = {
    inningNumber,
    rackNumber,
    topPlayerId: topId,
    bottomPlayerId: bottomId,
    topBalls: [],
    bottomBalls: [],
    complete: false,
    uiComplete: false,
    breakInning: true,
  };

  const rows: InningRow[] = [];

  for (let i = 0; i < timeline.length - 1; i++) {
    const prev = timeline[i];
    const next = timeline[i + 1];

    const eventType = next.lastEventType as EventType | undefined;
    const eventBall = next.lastEventBall;
    const eventRackNumber = safeRackNumber(next.rackNumber, rackNumber);

    if (eventRackNumber !== rackNumber) {
      if (rowHasContent(currentRow)) {
        rows.push(currentRow);
      }
      rackNumber = eventRackNumber;
      availableSet = new Set<BallNumber>([1, 2, 3, 4, 5, 6, 7, 8]);
      const isFirstRowForRack = !seenRacks.has(rackNumber);
      seenRacks.add(rackNumber);
      currentRow = {
        inningNumber,
        rackNumber,
        topPlayerId: topId,
        bottomPlayerId: bottomId,
        topBalls: [],
        bottomBalls: [],
        complete: false,
        uiComplete: false,
        breakInning: isFirstRowForRack,
      };
    }

    if (eventType === "POCKET" && eventBall) {
      const shooter = prev.currentShooter;
      if (shooter === topId) {
        currentRow.topBalls = [...currentRow.topBalls, eventBall];
      } else {
        currentRow.bottomBalls = [...currentRow.bottomBalls, eventBall];
      }

      if (eventBall === 9) {
        currentRow.endedBy = "RACK_END";
        currentRow.uiComplete = true;
        const autoDead = availableSet.size;
        if (autoDead > 0) {
          currentRow.autoDeadCount = (currentRow.autoDeadCount ?? 0) + autoDead;
        }
        availableSet.clear();
      } else {
        availableSet.delete(eventBall);
      }
    }

    if (eventType === "DEAD" && eventBall && eventBall !== 9) {
      availableSet.delete(eventBall);
    }

    if (eventType === "MISS" || eventType === "FOUL") {
      if (prev.currentShooter === bottomId) {
        currentRow.complete = true;
        currentRow.endedBy = eventType;
        currentRow.uiComplete = true;
        rows.push(currentRow);
        inningNumber += 1;
        currentRow = {
          inningNumber,
          rackNumber,
          topPlayerId: topId,
          bottomPlayerId: bottomId,
          topBalls: [],
          bottomBalls: [],
          complete: false,
          uiComplete: false,
          breakInning: false,
        };
      }
    }
  }

  rows.push(currentRow);

  const safetyMarks = state.safetyMarks ?? {};
  return rows.map((row) => {
    const key = `${row.rackNumber}:${row.inningNumber}`;
    const mark = safetyMarks[key];
    const safetyTop = !!mark?.[topId];
    const safetyBottom = !!mark?.[bottomId];
    return {
      ...row,
      safety: safetyTop || safetyBottom,
      safetyTop,
      safetyBottom,
    };
  });
};
