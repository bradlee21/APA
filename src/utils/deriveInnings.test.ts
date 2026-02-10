import { describe, expect, it } from "vitest";
import { createMatch, miss, type MatchState } from "../engine/apa9";
import { deriveInningRows } from "./deriveInnings";

function newMatch(breaksFirst: "A" | "B" = "A"): MatchState {
  return createMatch({
    playerAName: "A",
    playerBName: "B",
    skillLevelA: 1,
    skillLevelB: 1,
    breaksFirst,
  });
}

describe("deriveInningRows", () => {
  it("keeps Break on the inning that starts the rack even if the breaker misses", () => {
    let s = newMatch("A");
    s = miss(s); // breaker A misses -> shooter B
    s = miss(s); // bottom B misses -> inning completes

    const rows = deriveInningRows(s);
    expect(rows.length).toBe(2);
    expect(rows[0].breakInning).toBe(true);
    expect(rows[0].rackNumber).toBe(1);
    expect(rows[0].endedBy).toBe("MISS");
    expect(rows[1].breakInning).toBe(false);
    expect(rows[1].rackNumber).toBe(1);
  });
});
