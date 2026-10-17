import {
  FAMILIAS,
  FAMILIA_EVENTS,
  GENERAL_MEETINGS,
  MEMBERS,
  SPECIAL_EVENTS,
  VIEWER_USERNAME,
  type ChapterEvent,
} from "./seed";
import type { IsoDate, Member, Role, Transaction, TxnCategory } from "./types";

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ENGAGEMENT: Record<Role, number> = {
  admin: 0.95,
  president: 0.95,
  officer: 0.9,
  chair: 0.85,
  big: 0.8,
  little: 0,
};

function memberByUsername(username: string): Member {
  const m = MEMBERS.find((x) => x.username === username);
  if (!m) throw new Error(`seed: no member named ${username}`);
  return m;
}

export function buildTransactions(): Transaction[] {
  const rand = mulberry32(20260423);
  const pick = <T,>(xs: readonly T[]): T => {
    const x = xs[Math.floor(rand() * xs.length)];
    if (x === undefined) throw new Error("seed: pick from an empty list");
    return x;
  };

  const officers = MEMBERS.filter((m) => m.role === "officer" || m.role === "president");
  const president = officers.find((m) => m.role === "president") ?? pick(officers);
  const bigsOf = (familiaId: number | null) =>
    MEMBERS.filter((m) => m.role === "big" && m.familiaId === familiaId);
  const viewer = memberByUsername(VIEWER_USERNAME);
  const awarder = (pool: readonly Member[], student: Member): Member => {
    const others = pool.filter((m) => m.id !== student.id);
    return others.length > 0 ? pick(others) : pick(officers.filter((m) => m.id !== student.id));
  };

  const txns: Transaction[] = [];
  const add = (
    student: Member,
    amount: number,
    reason: string,
    category: TxnCategory,
    addedBy: Member | null,
    createdAt: IsoDate,
    event: ChapterEvent | null = null,
  ) => {
    txns.push({
      id: txns.length + 1,
      studentId: student.id,
      amount,
      reason,
      category,
      addedById: addedBy?.id ?? null,
      createdAt,
      eventName: event?.name ?? "",
      eventDate: event?.date ?? null,
    });
  };
  const attend = (student: Member, e: ChapterEvent) =>
    add(student, e.points, `Attended ${e.name}`, "event", awarder(officers, student), e.date, e);
  const familiaEvent = (student: Member, i: 0 | 1) => {
    const fe = FAMILIA_EVENTS[i];
    const familia = FAMILIAS.find((f) => f.id === student.familiaId);
    if (!familia) return;
    const event = { name: `${familia.name} ${fe.label}`, date: fe.date, points: fe.points };
    const host = awarder(bigsOf(familia.id), student);
    add(student, fe.points, `Attended Familia ${fe.label}`, "familia", host, fe.date, event);
  };

  const meeting = (n: number): ChapterEvent => {
    const e = GENERAL_MEETINGS[n - 1];
    if (!e) throw new Error(`seed: no General Meeting ${n}`);
    return e;
  };
  const special = (name: string): ChapterEvent => {
    const e = SPECIAL_EVENTS.find((x) => x.name === name);
    if (!e) throw new Error(`seed: no event named ${name}`);
    return e;
  };

  for (const m of MEMBERS) {
    if (!m.isOfficialMember) continue;

    if (m.id === viewer.id) {
      attend(m, special("Welcome Week Kickoff"));
      for (const n of [1, 2, 3]) attend(m, meeting(n));
      familiaEvent(m, 0);
      attend(m, special("Career Panel Night"));
      for (const n of [5, 6]) attend(m, meeting(n));
      attend(m, special("Familia Olympics"));
      for (const n of [8, 9]) attend(m, meeting(n));
      add(m, 15, "Brought a friend to meeting", "special", memberByUsername("sarellano"), "2026-03-24");
      add(m, 30, "Mentored a Little", "leadership", president, "2026-03-27");
      for (const n of [10, 11]) attend(m, meeting(n));
      familiaEvent(m, 1);
      for (const n of [12, 13]) attend(m, meeting(n));
      continue;
    }

    const p = m.role === "little" ? 0.35 + rand() * 0.55 : ENGAGEMENT[m.role];
    for (const e of SPECIAL_EVENTS) if (rand() < p * 0.7) attend(m, e);
    for (const e of GENERAL_MEETINGS) if (rand() < p) attend(m, e);
    if (rand() < p) familiaEvent(m, 0);
    if (rand() < p) familiaEvent(m, 1);

    if (m.role === "officer" || m.role === "chair" || m.role === "president") {
      for (const date of ["2026-02-20", "2026-04-17"]) {
        if (rand() < p) add(m, 25, "Committee work", "leadership", awarder([president], m), date);
      }
    }
    if (m.role === "big" && rand() < p) {
      add(m, 30, "Mentored a Little", "leadership", president, "2026-03-27");
    }
    if (rand() < 0.3) {
      add(m, 15, "Brought a friend to meeting", "special", awarder(bigsOf(m.familiaId), m), pick(GENERAL_MEETINGS).date);
    }
    if (rand() < 0.08) {
      add(m, -5, "No-show after RSVP", "penalty", awarder(officers, m), special("Familia Olympics").date);
    }
  }

  const leader = memberByUsername("cnavarro");
  add(leader, 50, "Led the Resume Workshop", "leadership", president, special("Resume Workshop").date, special("Resume Workshop"));

  return txns;
}

export const TRANSACTIONS: Transaction[] = buildTransactions();
