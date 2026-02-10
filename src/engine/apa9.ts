export type PlayerId = "A" | "B";
export type BallNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type BallStatus = "available" | "madeByA" | "madeByB" | "dead";
export type EventType = "POCKET" | "DEAD" | "MISS" | "FOUL" | "CONFIRM_RACK" | "SAFETY";

export interface MatchConfig {
  playerAName: string;
  playerBName: string;
  skillLevelA: number;
  skillLevelB: number;
  breaksFirst: PlayerId;
  pointsToWinA?: number;
  pointsToWinB?: number;
}

interface RackState {
  rackPointsA: number;
  rackPointsB: number;
  deadBalls: number;
  rackEnded: boolean;
  ballStatus: Record<BallNumber, BallStatus>;
}

interface TotalsState {
  totalPointsA: number;
  totalPointsB: number;
}

export interface MatchState {
  config: MatchConfig;
  pointsToWinA: number;
  pointsToWinB: number;
  currentShooter: PlayerId;
  innings: number;
  rackNumber: number;
  rackStartInningIndex: number;
  breaker: PlayerId;
  lastEventType?: EventType;
  lastEventBall?: BallNumber;
  safetiesA: number;
  safetiesB: number;
  safetyMarks: Record<string, { A: boolean; B: boolean }>;
  rack: RackState;
  totals: TotalsState;
  matchEnded: boolean;
  history: MatchSnapshot[];
}

type MatchSnapshot = Omit<MatchState, "history">;

const POINTS_TO_WIN_BY_SKILL: { [level: number]: number } = {
  1: 14,
  2: 19,
  3: 25,
  4: 31,
  5: 38,
  6: 46,
  7: 55,
  8: 65,
  9: 75,
};

const allBalls: BallNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

function createBallStatus(): Record<BallNumber, BallStatus> {
  return {
    1: "available",
    2: "available",
    3: "available",
    4: "available",
    5: "available",
    6: "available",
    7: "available",
    8: "available",
    9: "available",
  };
}

function pointsToWinForSkill(skillLevel: number): number {
  return POINTS_TO_WIN_BY_SKILL[skillLevel] ?? POINTS_TO_WIN_BY_SKILL[5];
}

function otherPlayer(player: PlayerId): PlayerId {
  return player === "A" ? "B" : "A";
}

function safeRackNumber(value: number | undefined): number {
  return Number.isFinite(value) && value > 0 ? value : 1;
}

function snapshot(state: MatchState): MatchSnapshot {
  const { history, ...rest } = state;
  return rest;
}

function buildNext(state: MatchState, updates: Partial<MatchSnapshot>): MatchSnapshot {
  return { ...snapshot(state), ...updates };
}

function commit(state: MatchState, next: MatchSnapshot): MatchState {
  return { ...next, history: [...state.history, snapshot(state)] };
}

function assertCanScore(state: MatchState): void {
  if (state.matchEnded) {
    throw new Error("Match has ended.");
  }
  if (state.rack.rackEnded) {
    throw new Error("Rack has ended.");
  }
}

export function createMatch(config: MatchConfig): MatchState {
  const pointsToWinA = config.pointsToWinA ?? pointsToWinForSkill(config.skillLevelA);
  const pointsToWinB = config.pointsToWinB ?? pointsToWinForSkill(config.skillLevelB);

  return {
    config: { ...config },
    pointsToWinA,
    pointsToWinB,
    currentShooter: config.breaksFirst,
    innings: 0,
    rackNumber: 1,
    rackStartInningIndex: 1,
    breaker: config.breaksFirst,
    lastEventType: undefined,
    lastEventBall: undefined,
    safetiesA: 0,
    safetiesB: 0,
    safetyMarks: {},
    rack: {
      rackPointsA: 0,
      rackPointsB: 0,
      deadBalls: 0,
      rackEnded: false,
      ballStatus: createBallStatus(),
    },
    totals: {
      totalPointsA: 0,
      totalPointsB: 0,
    },
    matchEnded: false,
    history: [],
  };
}

export function pocketBall(state: MatchState, ball: BallNumber): MatchState {
  assertCanScore(state);
  if (ball < 1 || ball > 9) {
    throw new Error("Invalid ball.");
  }
  if (state.rack.ballStatus[ball] !== "available") {
    throw new Error("Ball is not available.");
  }

  const isNine = ball === 9;
  const points = isNine ? 2 : 1;
  const rack: RackState = {
    ...state.rack,
    ballStatus: {
      ...state.rack.ballStatus,
      [ball]: state.currentShooter === "A" ? "madeByA" : "madeByB",
    },
  };
  const totals: TotalsState = { ...state.totals };

  if (state.currentShooter === "A") {
    rack.rackPointsA += points;
    totals.totalPointsA += points;
  } else {
    rack.rackPointsB += points;
    totals.totalPointsB += points;
  }

  if (isNine) {
    let autoDead = 0;
    const nextBallStatus = { ...rack.ballStatus };
    for (const ballNum of allBalls) {
      if (ballNum === 9) continue;
      if (nextBallStatus[ballNum] === "available") {
        nextBallStatus[ballNum] = "dead";
        autoDead += 1;
      }
    }
    rack.ballStatus = nextBallStatus;
    rack.deadBalls += autoDead;
    rack.rackEnded = true;
  }

  const matchEnded =
    totals.totalPointsA >= state.pointsToWinA || totals.totalPointsB >= state.pointsToWinB;

  return commit(
    state,
    buildNext(state, {
      rack,
      totals,
      matchEnded,
      lastEventType: "POCKET",
      lastEventBall: ball,
    }),
  );
}

export function markDeadBall(state: MatchState, ball: BallNumber): MatchState {
  assertCanScore(state);
  if (ball < 1 || ball > 9) {
    throw new Error("Invalid ball.");
  }
  if (ball === 9) {
    throw new Error("9-ball is never dead.");
  }
  if (state.rack.ballStatus[ball] !== "available") {
    throw new Error("Ball is not available.");
  }
  const rack: RackState = {
    ...state.rack,
    deadBalls: state.rack.deadBalls + 1,
    ballStatus: {
      ...state.rack.ballStatus,
      [ball]: "dead",
    },
  };
  return commit(
    state,
    buildNext(state, { rack, lastEventType: "DEAD", lastEventBall: ball }),
  );
}

export function toggleSafety(state: MatchState): MatchState {
  assertCanScore(state);
  const inningNumber = state.innings + 1;
  const key = `${state.rackNumber}:${inningNumber}`;
  const current = state.safetyMarks[key] ?? { A: false, B: false };
  const shooter = state.currentShooter;
  const nextValue = !current[shooter];
  const safetiesA = state.safetiesA + (shooter === "A" ? (nextValue ? 1 : -1) : 0);
  const safetiesB = state.safetiesB + (shooter === "B" ? (nextValue ? 1 : -1) : 0);
  const safetyMarks = {
    ...state.safetyMarks,
    [key]: {
      ...current,
      [shooter]: nextValue,
    },
  };
  return commit(
    state,
    buildNext(state, {
      safetiesA,
      safetiesB,
      safetyMarks,
      lastEventType: "SAFETY",
      lastEventBall: undefined,
    }),
  );
}

function switchTurn(state: MatchState): MatchState {
  assertCanScore(state);
  const shooter = state.currentShooter;
  const bottomPlayer = otherPlayer(state.config.breaksFirst);
  const innings = state.innings + (shooter === bottomPlayer ? 1 : 0);
  return commit(
    state,
    buildNext(state, {
      currentShooter: otherPlayer(shooter),
      innings,
    }),
  );
}

export function miss(state: MatchState): MatchState {
  const next = switchTurn(state);
  return { ...next, lastEventType: "MISS", lastEventBall: undefined };
}

export function foul(state: MatchState): MatchState {
  const next = switchTurn(state);
  return { ...next, lastEventType: "FOUL", lastEventBall: undefined };
}

export function confirmRack(state: MatchState): MatchState {
  const summary = getRackSummary(state);
  if (!summary.isValid) {
    throw new Error("Rack total must equal 10.");
  }
  const nextRackNumber = safeRackNumber(state.rackNumber) + 1;
  const nextRackStartInningIndex = (Number.isFinite(state.innings) ? state.innings : 0) + 1;
  const rack: RackState = {
    rackPointsA: 0,
    rackPointsB: 0,
    deadBalls: 0,
    rackEnded: false,
    ballStatus: createBallStatus(),
  };
  return commit(
    state,
    buildNext(state, {
      rack,
      rackNumber: nextRackNumber,
      rackStartInningIndex: nextRackStartInningIndex,
      breaker: state.currentShooter,
      lastEventType: "CONFIRM_RACK",
      lastEventBall: undefined,
    }),
  );
}

export function undo(state: MatchState): MatchState {
  if (state.history.length === 0) {
    return state;
  }
  const previous = state.history[state.history.length - 1];
  const history = state.history.slice(0, -1);
  return { ...previous, history };
}

export function getRackSummary(state: MatchState): {
  rackA: number;
  rackB: number;
  dead: number;
  total: number;
  isValid: boolean;
  unavailableBalls: BallNumber[];
} {
  const rackA = state.rack.rackPointsA;
  const rackB = state.rack.rackPointsB;
  const dead = state.rack.deadBalls;
  const total = rackA + rackB + dead;
  const unavailableBalls = allBalls.filter((ball) => state.rack.ballStatus[ball] !== "available");
  return {
    rackA,
    rackB,
    dead,
    total,
    isValid: total === 10 && dead <= 8,
    unavailableBalls,
  };
}
