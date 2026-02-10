import { describe, expect, it } from "vitest";
import {
  createMatch,
  pocketBall,
  markDeadBall,
  miss,
  foul,
  confirmRack,
  toggleSafety,
  undo,
  getRackSummary,
  type MatchState,
} from "./apa9";

function newMatch(breaksFirst: "A" | "B" = "A"): MatchState {
  return createMatch({
    playerAName: "A",
    playerBName: "B",
    skillLevelA: 1,
    skillLevelB: 1,
    breaksFirst,
  });
}

describe("APA 9-ball engine", () => {
  it("adds 1 point for balls 1-8 and 2 points for 9, ending the rack on 9", () => {
    let s = newMatch("A");
    s = pocketBall(s, 1);
    s = pocketBall(s, 8);
    expect(s.rack.rackPointsA).toBe(2);
    expect(s.totals.totalPointsA).toBe(2);
    expect(s.rack.rackEnded).toBe(false);

    s = pocketBall(s, 9);
    expect(s.rack.rackPointsA).toBe(4); // +2 for 9
    expect(s.totals.totalPointsA).toBe(4);
    expect(s.rack.rackEnded).toBe(true);
  });

  it("dead balls increase dead count but not player totals", () => {
    let s = newMatch("A");
    s = markDeadBall(s, 3);
    s = pocketBall(s, 2);
    const sum = getRackSummary(s);
    expect(sum.dead).toBe(1);
    expect(sum.rackA).toBe(1);
    expect(s.totals.totalPointsA).toBe(1);
    expect(s.totals.totalPointsB).toBe(0);
  });

  it("miss switches shooter; foul switches shooter", () => {
    let s = newMatch("A");
    expect(s.currentShooter).toBe("A");
    s = miss(s);
    expect(s.currentShooter).toBe("B");
    s = foul(s);
    expect(s.currentShooter).toBe("A");
  });

  it("innings increment ONLY when the bottom player ends their turn via miss/foul", () => {
    // breaksFirst = A, so bottom player is B
    let s = newMatch("A");
    expect(s.innings).toBe(0);

    // A misses -> no inning
    s = miss(s);
    expect(s.currentShooter).toBe("B");
    expect(s.innings).toBe(0);

    // B misses -> inning +1
    s = miss(s);
    expect(s.currentShooter).toBe("A");
    expect(s.innings).toBe(1);

    // A fouls -> no inning
    s = foul(s);
    expect(s.currentShooter).toBe("B");
    expect(s.innings).toBe(1);

    // B fouls -> inning +1
    s = foul(s);
    expect(s.currentShooter).toBe("A");
    expect(s.innings).toBe(2);
  });

  it("locks scoring when rack ended until confirmRack or undo", () => {
    let s = newMatch("A");
    s = pocketBall(s, 9);
    expect(s.rack.rackEnded).toBe(true);
    expect(() => pocketBall(s, 1)).toThrow();
    expect(() => markDeadBall(s, 2)).toThrow();
    expect(() => miss(s)).toThrow();
    expect(() => foul(s)).toThrow();
  });

  it("confirmRack requires rack total to equal 10 and then resets rack counters", () => {
    let s = newMatch("A");
    // Make 9 (2 points) -> remaining balls become dead to total 10
    s = pocketBall(s, 9);
    const sum = getRackSummary(s);
    expect(sum.total).toBe(10);
    expect(sum.isValid).toBe(true);

    s = confirmRack(s);
    expect(s.rack.rackEnded).toBe(false);
    expect(s.rack.rackPointsA).toBe(0);
    expect(s.rack.rackPointsB).toBe(0);
    expect(s.rack.deadBalls).toBe(0);
  });

  it("undo restores previous state (including innings and rackEnded)", () => {
    let s = newMatch("A");
    s = miss(s); // A miss, shooter B, innings still 0
    s = miss(s); // B miss, shooter A, innings 1
    expect(s.innings).toBe(1);

    s = undo(s); // undo B miss
    expect(s.currentShooter).toBe("B");
    expect(s.innings).toBe(0);

    s = pocketBall(s, 9);
    expect(s.rack.rackEnded).toBe(true);

    s = undo(s);
    expect(s.rack.rackEnded).toBe(false);
  });

  it("marking a ball dead prevents pocketing it", () => {
    let s = newMatch("A");
    s = markDeadBall(s, 4);
    expect(() => pocketBall(s, 4)).toThrow();
  });

  it("pocketing a ball prevents marking it dead", () => {
    let s = newMatch("A");
    s = pocketBall(s, 5);
    expect(() => markDeadBall(s, 5)).toThrow();
  });

  it("pocketing the same ball twice throws", () => {
    let s = newMatch("A");
    s = pocketBall(s, 6);
    expect(() => pocketBall(s, 6)).toThrow();
  });

  it("marking the 9-ball dead throws", () => {
    let s = newMatch("A");
    expect(() => markDeadBall(s, 9)).toThrow();
  });

  it("auto-deads remaining balls when 9 is made after other balls", () => {
    let s = newMatch("A");
    s = pocketBall(s, 1);
    s = pocketBall(s, 8);
    s = pocketBall(s, 9);
    const sum = getRackSummary(s);
    expect(sum.dead).toBe(6);
    expect(sum.total).toBe(10);
  });

  it("toggles a safety for the current shooter without changing turns", () => {
    let s = newMatch("A");
    expect(s.currentShooter).toBe("A");
    expect(s.safetiesA).toBe(0);
    s = toggleSafety(s);
    expect(s.safetiesA).toBe(1);
    expect(s.currentShooter).toBe("A");
    s = toggleSafety(s);
    expect(s.safetiesA).toBe(0);
  });

  it("undo restores safety toggle", () => {
    let s = newMatch("A");
    s = toggleSafety(s);
    expect(s.safetiesA).toBe(1);
    s = undo(s);
    expect(s.safetiesA).toBe(0);
  });
});
