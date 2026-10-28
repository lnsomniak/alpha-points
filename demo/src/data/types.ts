export type IsoDate = string;

export type Role = "little" | "big" | "chair" | "officer" | "president" | "admin";

export type TxnCategory =
  | "event"
  | "familia"
  | "leadership"
  | "special"
  | "adjustment"
  | "penalty";

export type RubricCategory =
  | "attendance"
  | "participation"
  | "leadership"
  | "social"
  | "special";

export type RubricId =
  | "attendMeeting"
  | "attendSpecial"
  | "attendFamilia"
  | "bringFriend"
  | "askQuestion"
  | "socialPost"
  | "leadWorkshop"
  | "committee"
  | "mentor"
  | "bonding"
  | "tabling"
  | "perfect"
  | "officerRec";

export type MilestoneId = "rookie" | "bronze" | "silver" | "gold" | "legend";

export type SpecialEventId = "welcome" | "career" | "olympics" | "resume" | "alumni";

export type FamiliaEventId = "dinner" | "study";

export type EventRef =
  | { kind: "meeting"; n: number }
  | { kind: "special"; id: SpecialEventId }
  | { kind: "familia"; id: FamiliaEventId; familiaId: number };

export type Reason =
  | { kind: "attended"; event: EventRef }
  | { kind: "familiaEvent"; id: FamiliaEventId }
  | { kind: "friend" | "mentored" | "committee" | "noShow" | "ledWorkshop" };

export interface Familia {
  id: number;
  name: string;
  color: string;
}

export interface Member {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  role: Role;
  familiaId: number | null;
  isOfficialMember: boolean;
}

export interface Transaction {
  id: number;
  studentId: number;
  amount: number;
  reason: Reason;
  category: TxnCategory;
  addedById: number | null;
  createdAt: IsoDate;
  event: EventRef | null;
  eventDate: IsoDate | null;
}

export interface RubricItem {
  id: RubricId;
  points: number;
  category: RubricCategory;
  maxPerSemester: number | null;
  order: number;
}

export interface Milestone {
  threshold: number;
  id: MilestoneId;
  emoji: string;
}

export interface Week {
  weekStart: IsoDate;
  weekEnd: IsoDate;
  points: number;
  isActive: boolean;
}
