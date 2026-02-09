export type PlayerId = "A" | "B";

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

function pointsToWinForSkill(skillLevel: number): number {
  return POINTS_TO_WIN_BY_SKILL[skillLevel] ?? POINTS_TO_WIN_BY_SKILL[5];
}

function otherPlayer(player: PlayerId): PlayerId {
  return player === "A" ? "B" : "A";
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
    rack: {
      rackPointsA: 0,
      rackPointsB: 0,
      deadBalls: 0,
      rackEnded: false,
    },
    totals: {
      totalPointsA: 0,
      totalPointsB: 0,
    },
    matchEnded: false,
    history: [],
  };
}

export function pocketBall(state: MatchState, ball: number): MatchState {
  assertCanScore(state);
  if (ball < 1 || ball > 9) {
    throw new Error("Invalid ball.");
  }

  const isNine = ball === 9;
  const points = isNine ? 2 : 1;
  const rack: RackState = { ...state.rack };
  const totals: TotalsState = { ...state.totals };

  if (state.currentShooter === "A") {
    rack.rackPointsA += points;
    totals.totalPointsA += points;
  } else {
    rack.rackPointsB += points;
    totals.totalPointsB += points;
  }

  if (isNine) {
    rack.rackEnded = true;
  }

  const matchEnded =
    totals.totalPointsA >= state.pointsToWinA || totals.totalPointsB >= state.pointsToWinB;

  return commit(state, buildNext(state, { rack, totals, matchEnded }));
}

export function addDeadBall(state: MatchState): MatchState {
  assertCanScore(state);
  if (state.rack.deadBalls >= 8) {
    throw new Error("9-ball is never dead.");
  }
  const rack: RackState = { ...state.rack, deadBalls: state.rack.deadBalls + 1 };
  return commit(state, buildNext(state, { rack }));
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
  return switchTurn(state);
}

export function foul(state: MatchState): MatchState {
  return switchTurn(state);
}

export function confirmRack(state: MatchState): MatchState {
  const summary = getRackSummary(state);
  if (!summary.isValid) {
    throw new Error("Rack total must equal 10.");
  }
  const rack: RackState = {
    rackPointsA: 0,
    rackPointsB: 0,
    deadBalls: 0,
    rackEnded: false,
  };
  return commit(state, buildNext(state, { rack }));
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
} {
  const rackA = state.rack.rackPointsA;
  const rackB = state.rack.rackPointsB;
  const dead = state.rack.deadBalls;
  const total = rackA + rackB + dead;
  return {
    rackA,
    rackB,
    dead,
    total,
    isValid: total === 10 && dead <= 8,
  };
}
