import { familiaRankings, officialRanking, totalsById } from "./derive";
import { FAMILIAS, MEMBERS, VIEWER_USERNAME } from "./seed";
import { TRANSACTIONS } from "./transactions";
import type { Member } from "./types";

export const TOTALS = totalsById(TRANSACTIONS);
export const RANKING = officialRanking(MEMBERS, TOTALS);
export const FAMILIA_RANKINGS = familiaRankings(FAMILIAS, MEMBERS, TOTALS);

const byId = new Map(MEMBERS.map((m) => [m.id, m]));

export function memberById(id: number | null): Member | null {
  return id === null ? null : (byId.get(id) ?? null);
}

export function pointsOf(m: Member): number {
  return TOTALS.get(m.id) ?? 0;
}

const viewer = MEMBERS.find((m) => m.username === VIEWER_USERNAME);
if (!viewer) throw new Error(`seed: no member named ${VIEWER_USERNAME}`);
export const VIEWER: Member = viewer;
