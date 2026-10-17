import type { ReactNode } from "react";
import type { Role, TxnCategory } from "./data/types";

export function medal(position: number): ReactNode {
  return ({ 1: "🥇", 2: "🥈", 3: "🥉" } as Record<number, string>)[position] ?? `#${position}`;
}

export function podiumBorder(position: number): string {
  return (
    ({ 1: "border-l-4 border-yellow-400", 2: "border-l-4 border-gray-400", 3: "border-l-4 border-amber-600" } as Record<
      number,
      string
    >)[position] ?? ""
  );
}

export function pointsTone(points: number): string {
  if (points >= 200) return "text-yellow-400";
  if (points >= 100) return "text-gray-300";
  if (points >= 50) return "text-amber-600";
  return "text-white";
}

export function roleBadge(role: Role): string {
  switch (role) {
    case "admin":
      return "bg-red-500/20 text-red-400";
    case "president":
      return "bg-purple-500/20 text-purple-400";
    case "officer":
      return "bg-blue-500/20 text-blue-400";
    case "big":
      return "bg-green-500/20 text-green-400";
    default:
      return "bg-gray-500/20 text-gray-400";
  }
}

const CATEGORY_BADGE: Partial<Record<TxnCategory, string>> = {
  event: "bg-blue-500/20 text-blue-400",
  familia: "bg-purple-500/20 text-purple-400",
  special: "bg-yellow-500/20 text-yellow-400",
  penalty: "bg-red-500/20 text-red-400",
};

export function categoryBadge(category: TxnCategory, withLeadership: boolean): string {
  if (withLeadership && category === "leadership") return "bg-green-500/20 text-green-400";
  return CATEGORY_BADGE[category] ?? "bg-gray-500/20 text-gray-400";
}
