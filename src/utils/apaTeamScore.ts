export type TeamScoreSplit = { winner: number; loser: number };

const SPLITS: TeamScoreSplit[] = [
  { winner: 20, loser: 0 },
  { winner: 19, loser: 1 },
  { winner: 18, loser: 2 },
  { winner: 17, loser: 3 },
  { winner: 16, loser: 4 },
  { winner: 15, loser: 5 },
  { winner: 14, loser: 6 },
  { winner: 13, loser: 7 },
  { winner: 12, loser: 8 },
];

const MAX_BY_SL: Record<number, number[]> = {
  1: [2, 3, 4, 6, 7, 8, 10, 11, 13],
  2: [3, 5, 7, 8, 10, 12, 14, 16, 18],
  3: [4, 6, 9, 11, 14, 16, 19, 21, 24],
  4: [5, 8, 11, 14, 18, 21, 24, 27, 30],
  5: [6, 10, 14, 18, 22, 26, 29, 33, 37],
  6: [8, 12, 17, 22, 27, 31, 36, 40, 45],
  7: [10, 15, 21, 26, 32, 37, 43, 49, 54],
  8: [13, 19, 26, 32, 39, 45, 52, 58, 64],
  9: [17, 24, 31, 38, 46, 53, 60, 67, 74],
};

export function getApaTeamScore(loserSL: number, loserPts: number): TeamScoreSplit {
  if (!Number.isFinite(loserSL) || !Number.isInteger(loserSL) || loserSL < 1 || loserSL > 9) {
    return SPLITS[0];
  }

  const maxes = MAX_BY_SL[loserSL];
  const safePts = Math.max(0, Number.isFinite(loserPts) ? Math.floor(loserPts) : 0);

  for (let i = 0; i < maxes.length; i += 1) {
    if (safePts <= maxes[i]) {
      return SPLITS[i];
    }
  }

  return SPLITS[SPLITS.length - 1];
}
