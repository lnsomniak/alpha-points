import { Fragment, type ReactNode } from "react";
import type { Role, TxnCategory } from "./data/types";

export function medal(position: number): ReactNode {
  return ({ 1: "🥇", 2: "🥈", 3: "🥉" } as Record<number, string>)[position] ?? `#${position}`;
}

export function podiumBorder(position: number): string {
  return (
    ({ 1: "border-l-4 border-gold-mark", 2: "border-l-4 border-silver-mark", 3: "border-l-4 border-bronze-mark" } as Record<
      number,
      string
    >)[position] ?? ""
  );
}

export function pointsTone(points: number): string {
  if (points >= 200) return "text-gold";
  if (points >= 100) return "text-silver";
  if (points >= 50) return "text-bronze";
  return "text-ink";
}

export function roleBadge(role: Role): string {
  switch (role) {
    case "admin":
      return "bg-loss-mark/20 text-loss";
    case "president":
      return "bg-violet-mark/20 text-violet";
    case "officer":
      return "bg-info-mark/20 text-info";
    case "big":
      return "bg-gain-mark/20 text-gain";
    default:
      return "bg-muted/20 text-muted";
  }
}

const CATEGORY_BADGE: Partial<Record<TxnCategory, string>> = {
  event: "bg-info-mark/20 text-info",
  familia: "bg-violet-mark/20 text-violet",
  special: "bg-gold-mark/20 text-gold",
  penalty: "bg-loss-mark/20 text-loss",
};

export function categoryBadge(category: TxnCategory, withLeadership: boolean): string {
  if (withLeadership && category === "leadership") return "bg-gain-mark/20 text-gain";
  return CATEGORY_BADGE[category] ?? "bg-muted/20 text-muted";
}

/** Places elements into a template's `{slot}`s, so the translation keeps its own word order. */
export function fill(template: string, slots: Record<string, ReactNode>): ReactNode {
  return template.split(/\{(\w+)\}/).map((part, i) => <Fragment key={i}>{i % 2 === 1 ? (slots[part] ?? `{${part}}`) : part}</Fragment>);
}

export const familiaMark = (id: number): string => `var(--familia-${id}-mark)`;
export const familiaText = (id: number): string => `var(--familia-${id}-text)`;
