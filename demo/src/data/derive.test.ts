import { describe, expect, it } from "vitest";
import {
  activityStreak,
  currentStreak,
  familiaRankings,
  milestoneStatus,
  rankOf,
  recentFirst,
  rubricByCategory,
  totalsById,
  widthRatio,
} from "./derive";
import { FAMILIAS, MEMBERS, RUBRIC, TODAY, VIEWER_USERNAME } from "./seed";
import { TRANSACTIONS, buildTransactions } from "./transactions";
import type { Member, Transaction } from "./types";

const member = (id: number, official = true, familiaId: number | null = 1): Member => ({
  id,
  username: `m${id}`,
  firstName: `M${id}`,
  lastName: "",
  role: "little",
  familiaId,
  isOfficialMember: official,
});

let nextId = 1;
const txn = (studentId: number, amount: number, createdAt: string): Transaction => ({
  id: nextId++,
  studentId,
  amount,
  reason: "r",
  category: "event",
  addedById: null,
  createdAt,
  eventName: "",
  eventDate: null,
});

describe("rankOf", () => {
  const members = [member(1), member(2), member(3), member(4, false)];
  const totals = new Map([[1, 50], [2, 50], [3, 10], [4, 999]]);

  it("counts only official members with strictly more points", () => {
    expect(rankOf(members[0]!, members, totals)).toBe(1);
    expect(rankOf(members[1]!, members, totals)).toBe(1);
    expect(rankOf(members[2]!, members, totals)).toBe(3);
  });

  it("gives a pending member no rank", () => {
    expect(rankOf(members[3]!, members, totals)).toBeNull();
  });
});

describe("activityStreak", () => {
  // 2026-04-23 is a Thursday; its week runs Monday 04-20 to Sunday 04-26.
  const txns = [txn(1, 10, "2026-04-20"), txn(1, 5, "2026-04-26"), txn(1, 10, "2026-04-19"), txn(2, 99, "2026-04-21")];

  it("lists weeks oldest first, ending with the current week", () => {
    const weeks = activityStreak(txns, 1, "2026-04-23", 3);
    expect(weeks.map((w) => w.weekStart)).toEqual(["2026-04-06", "2026-04-13", "2026-04-20"]);
    expect(weeks.at(-1)?.weekEnd).toBe("2026-04-26");
  });

  it("includes Monday and Sunday in a week and ignores other students", () => {
    const weeks = activityStreak(txns, 1, "2026-04-23", 2);
    expect(weeks.map((w) => w.points)).toEqual([10, 15]);
  });

  it("marks a week whose points net to zero as inactive", () => {
    const weeks = activityStreak([txn(1, 10, "2026-04-21"), txn(1, -10, "2026-04-22")], 1, "2026-04-23", 1);
    expect(weeks[0]?.isActive).toBe(false);
  });
});

describe("currentStreak", () => {
  it("counts back from this week to the first inactive week", () => {
    const txns = [txn(1, 10, "2026-04-21"), txn(1, 10, "2026-04-14"), txn(1, 10, "2026-03-31")];
    expect(currentStreak(txns, 1, "2026-04-23")).toBe(2);
  });

  it("is zero when this week has no points", () => {
    expect(currentStreak([txn(1, 10, "2026-04-14")], 1, "2026-04-23")).toBe(0);
  });
});

describe("milestoneStatus", () => {
  it("reaches a milestone at exactly its threshold", () => {
    const s = milestoneStatus(200);
    expect(s.current?.name).toBe("Gold");
    expect(s.next?.name).toBe("Legend");
    expect(s.pointsToNext).toBe(300);
  });

  it("has no current milestone below 25", () => {
    const s = milestoneStatus(24);
    expect(s.current).toBeNull();
    expect(s.next?.name).toBe("Rookie");
    expect(s.pointsToNext).toBe(1);
  });

  it("has nothing next past Legend", () => {
    expect(milestoneStatus(600)).toMatchObject({ next: null, pointsToNext: 0 });
  });
});

describe("familiaRankings", () => {
  it("sums every member's points but counts only official members", () => {
    const members = [member(1, true, 1), member(2, false, 1), member(3, true, 2)];
    const totals = new Map([[1, 10], [2, 40], [3, 30]]);
    const [first, second] = familiaRankings(FAMILIAS.slice(0, 2), members, totals);
    expect(first).toMatchObject({ id: 1, totalPoints: 50, memberCount: 1 });
    expect(second).toMatchObject({ id: 2, totalPoints: 30, memberCount: 1 });
  });
});

describe("recentFirst", () => {
  it("orders by date, newest first, then by the later id", () => {
    const a = txn(1, 1, "2026-03-01");
    const b = txn(1, 1, "2026-04-01");
    const c = txn(1, 1, "2026-04-01");
    expect(recentFirst([a, b, c]).map((t) => t.id)).toEqual([c.id, b.id, a.id]);
  });
});

describe("widthRatio", () => {
  it("rounds to a percentage and is zero against a zero max", () => {
    expect(widthRatio(1, 3)).toBe(33);
    expect(widthRatio(5, 0)).toBe(0);
  });
});

describe("rubricByCategory", () => {
  it("groups in category order, then by each item's order", () => {
    const groups = rubricByCategory(RUBRIC);
    expect(groups.map(([label]) => label)).toEqual([
      "📅 Attendance",
      "⭐ Leadership",
      "🙋 Participation",
      "💬 Social",
      "🎉 Special",
    ]);
    expect(groups[1]?.[1].map((i) => i.name)).toEqual(["Lead a Workshop", "Committee Work", "Mentor a Member"]);
  });
});

describe("seed", () => {
  const ids = new Set(MEMBERS.map((m) => m.id));
  const viewer = MEMBERS.find((m) => m.username === VIEWER_USERNAME);

  it("builds the same ledger every time", () => {
    expect(buildTransactions()).toEqual(TRANSACTIONS);
  });

  it("points every transaction at a member who exists", () => {
    for (const t of TRANSACTIONS) {
      expect(ids.has(t.studentId)).toBe(true);
      if (t.addedById !== null) expect(ids.has(t.addedById)).toBe(true);
    }
  });

  it("gives pending members no transactions and unique usernames", () => {
    const pending = new Set(MEMBERS.filter((m) => !m.isOfficialMember).map((m) => m.id));
    expect(TRANSACTIONS.some((t) => pending.has(t.studentId))).toBe(false);
    expect(new Set(MEMBERS.map((m) => m.username)).size).toBe(MEMBERS.length);
  });

  it("signs in an official Big with 245 points on a five-week streak", () => {
    expect(viewer).toMatchObject({ role: "big", isOfficialMember: true });
    expect(totalsById(TRANSACTIONS).get(viewer!.id)).toBe(245);
    expect(currentStreak(TRANSACTIONS, viewer!.id, TODAY)).toBe(5);
  });

  it("never has a member award points to themselves", () => {
    expect(TRANSACTIONS.filter((t) => t.addedById === t.studentId)).toEqual([]);
  });

  it("dates nothing after the frozen today", () => {
    expect(TRANSACTIONS.every((t) => t.createdAt <= TODAY)).toBe(true);
  });
});
