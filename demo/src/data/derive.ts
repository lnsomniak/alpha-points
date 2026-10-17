import { addDays, mondayOf } from "./dates";
import type {
  Familia,
  IsoDate,
  Member,
  Milestone,
  Role,
  RubricCategory,
  RubricItem,
  Transaction,
  TxnCategory,
  Week,
} from "./types";

export const ROLE_LABEL: Record<Role, string> = {
  little: "Little",
  big: "Big",
  chair: "Chair",
  officer: "Officer",
  president: "President",
  admin: "Admin",
};

export const CATEGORY_LABEL: Record<TxnCategory, string> = {
  event: "Event Attendance",
  familia: "Familia Activity",
  leadership: "Leadership Bonus",
  special: "Special Recognition",
  adjustment: "Manual Adjustment",
  penalty: "Penalty",
};

const RUBRIC_LABEL: Record<RubricCategory, string> = {
  attendance: "📅 Attendance",
  participation: "🙋 Participation",
  leadership: "⭐ Leadership",
  social: "💬 Social",
  special: "🎉 Special",
};

const MILESTONES: Milestone[] = [
  { threshold: 25, name: "Rookie", emoji: "🏁" },
  { threshold: 50, name: "Bronze", emoji: "🥉" },
  { threshold: 100, name: "Silver", emoji: "🥈" },
  { threshold: 200, name: "Gold", emoji: "🥇" },
  { threshold: 500, name: "Legend", emoji: "🏆" },
];

export function fullName(m: Member): string {
  return `${m.firstName} ${m.lastName}`.trim() || m.username;
}

export function totalsById(txns: readonly Transaction[]): Map<number, number> {
  const totals = new Map<number, number>();
  for (const t of txns) totals.set(t.studentId, (totals.get(t.studentId) ?? 0) + t.amount);
  return totals;
}

export function byPointsDesc(members: readonly Member[], totals: Map<number, number>): Member[] {
  return [...members].sort((a, b) => (totals.get(b.id) ?? 0) - (totals.get(a.id) ?? 0) || a.id - b.id);
}

export function officialRanking(members: readonly Member[], totals: Map<number, number>): Member[] {
  return byPointsDesc(members.filter((m) => m.isOfficialMember), totals);
}

export function rankOf(member: Member, members: readonly Member[], totals: Map<number, number>): number | null {
  if (!member.isOfficialMember) return null;
  const mine = totals.get(member.id) ?? 0;
  return members.filter((m) => m.isOfficialMember && (totals.get(m.id) ?? 0) > mine).length + 1;
}

export function activityStreak(txns: readonly Transaction[], studentId: number, today: IsoDate, weeks: number): Week[] {
  const mine = txns.filter((t) => t.studentId === studentId);
  const currentMonday = mondayOf(today);
  const out: Week[] = [];
  for (let i = 0; i < weeks; i++) {
    const weekStart = addDays(currentMonday, -7 * i);
    const weekEnd = addDays(weekStart, 6);
    const points = mine
      .filter((t) => t.createdAt >= weekStart && t.createdAt <= weekEnd)
      .reduce((sum, t) => sum + t.amount, 0);
    out.push({ weekStart, weekEnd, points, isActive: points > 0 });
  }
  return out.reverse();
}

export function currentStreak(txns: readonly Transaction[], studentId: number, today: IsoDate): number {
  const recentFirst = activityStreak(txns, studentId, today, 52).reverse();
  let streak = 0;
  for (const week of recentFirst) {
    if (!week.isActive) break;
    streak++;
  }
  return streak;
}

export interface MilestoneStatus {
  current: Milestone | null;
  next: Milestone | null;
  pointsToNext: number;
}

export function milestoneStatus(points: number): MilestoneStatus {
  let current: Milestone | null = null;
  let next: Milestone | null = null;
  for (const m of MILESTONES) {
    if (points >= m.threshold) current = m;
    else if (next === null) next = m;
  }
  return { current, next, pointsToNext: next ? next.threshold - points : 0 };
}

export interface FamiliaStanding extends Familia {
  totalPoints: number;
  memberCount: number;
}

export function familiaRankings(
  familias: readonly Familia[],
  members: readonly Member[],
  totals: Map<number, number>,
): FamiliaStanding[] {
  const standings = familias.map((f) => {
    const inFamilia = members.filter((m) => m.familiaId === f.id);
    return {
      ...f,
      totalPoints: inFamilia.reduce((sum, m) => sum + (totals.get(m.id) ?? 0), 0),
      memberCount: inFamilia.filter((m) => m.isOfficialMember).length,
    };
  });
  return standings.sort((a, b) => b.totalPoints - a.totalPoints);
}

export function recentFirst(txns: readonly Transaction[]): Transaction[] {
  return [...txns].sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : b.id - a.id));
}

export function widthRatio(value: number, max: number): number {
  if (max <= 0) return 0;
  return Math.round((value / max) * 100);
}

export function rubricByCategory(items: readonly RubricItem[]): [string, RubricItem[]][] {
  const sorted = [...items].sort((a, b) => (a.category < b.category ? -1 : a.category > b.category ? 1 : a.order - b.order));
  const groups = new Map<string, RubricItem[]>();
  for (const item of sorted) {
    const label = RUBRIC_LABEL[item.category];
    groups.set(label, [...(groups.get(label) ?? []), item]);
  }
  return [...groups];
}
