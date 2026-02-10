import type { MatchState } from "../engine/apa9";

export type RootStackParamList = {
  Setup: undefined;
  LiveMatch: { matchState: MatchState };
  Summary: { finalState: MatchState };
};
