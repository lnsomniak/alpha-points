import { FAMILIA_EVENT_NAMES, FAMILIA_EVENT_REASONS, MEETING_WORDS, REASONS, SPECIAL_WORDS, say, t } from "./copy";
import { FAMILIAS } from "./data/seed";
import type { EventRef, Reason } from "./data/types";

function familiaName(id: number): string {
  const familia = FAMILIAS.find((f) => f.id === id);
  if (!familia) throw new Error(`activity: no familia ${id}`);
  return familia.name;
}

export function eventName(ref: EventRef): string {
  switch (ref.kind) {
    case "meeting":
      return say(MEETING_WORDS.name, { n: ref.n });
    case "special":
      return say(SPECIAL_WORDS[ref.id].name);
    case "familia":
      return say(FAMILIA_EVENT_NAMES[ref.id], { familia: familiaName(ref.familiaId) });
  }
}

function atEvent(ref: EventRef): string {
  switch (ref.kind) {
    case "meeting":
      return say(MEETING_WORDS.at, { n: ref.n });
    case "special":
      return say(SPECIAL_WORDS[ref.id].at);
    case "familia":
      return eventName(ref);
  }
}

export function reasonText(reason: Reason): string {
  switch (reason.kind) {
    case "attended":
      return t("reasonAttended", { atEvent: atEvent(reason.event) });
    case "familiaEvent":
      return say(FAMILIA_EVENT_REASONS[reason.id]);
    default:
      return say(REASONS[reason.kind]);
  }
}
