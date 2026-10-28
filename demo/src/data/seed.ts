import type { EventRef, Familia, FamiliaEventId, IsoDate, Member, Role, RubricItem, SpecialEventId } from "./types";

// Every person here is invented. Nothing is read from the app's database.

export const TODAY: IsoDate = "2026-04-23";

export const FAMILIAS: Familia[] = [
  { id: 1, name: "Familia Ferrari", color: "#DC143C" },
  { id: 2, name: "Familia McLaren", color: "#FF8000" },
  { id: 3, name: "Familia Mercedes", color: "#00D2BE" },
  { id: 4, name: "Familia Red Bull", color: "#1E41FF" },
  { id: 5, name: "Familia Cadillac", color: "#C9B037" },
];

export const RUBRIC: RubricItem[] = [
  { id: "attendMeeting", points: 10, category: "attendance", maxPerSemester: null, order: 0 },
  { id: "attendSpecial", points: 20, category: "attendance", maxPerSemester: null, order: 1 },
  { id: "attendFamilia", points: 15, category: "attendance", maxPerSemester: null, order: 2 },
  { id: "bringFriend", points: 15, category: "participation", maxPerSemester: 5, order: 0 },
  { id: "askQuestion", points: 5, category: "participation", maxPerSemester: null, order: 1 },
  { id: "socialPost", points: 5, category: "participation", maxPerSemester: 10, order: 2 },
  { id: "leadWorkshop", points: 50, category: "leadership", maxPerSemester: 4, order: 0 },
  { id: "committee", points: 25, category: "leadership", maxPerSemester: null, order: 1 },
  { id: "mentor", points: 30, category: "leadership", maxPerSemester: null, order: 2 },
  { id: "bonding", points: 10, category: "social", maxPerSemester: null, order: 0 },
  { id: "tabling", points: 20, category: "social", maxPerSemester: 8, order: 1 },
  { id: "perfect", points: 50, category: "special", maxPerSemester: 4, order: 0 },
  { id: "officerRec", points: 100, category: "special", maxPerSemester: null, order: 1 },
];

export interface ChapterEvent {
  ref: EventRef;
  date: IsoDate;
  points: number;
}

export const GENERAL_MEETINGS: ChapterEvent[] = [
  "2026-01-20", "2026-01-27", "2026-02-03", "2026-02-10", "2026-02-17", "2026-02-24",
  "2026-03-03", "2026-03-10", "2026-03-24", "2026-03-31", "2026-04-07", "2026-04-14",
  "2026-04-21",
].map((date, i) => ({ ref: { kind: "meeting", n: i + 1 }, date, points: 10 }));

const special = (id: SpecialEventId, date: IsoDate, points: number): ChapterEvent => ({ ref: { kind: "special", id }, date, points });

export const SPECIAL_EVENTS: ChapterEvent[] = [
  special("welcome", "2026-01-15", 15),
  special("career", "2026-02-12", 20),
  special("olympics", "2026-02-28", 25),
  special("resume", "2026-03-05", 20),
  special("alumni", "2026-04-02", 20),
];

export const FAMILIA_EVENTS: readonly { id: FamiliaEventId; date: IsoDate; points: number }[] = [
  { id: "dinner", date: "2026-02-06", points: 15 },
  { id: "study", date: "2026-04-10", points: 15 },
];

type Row = [first: string, last: string, role: Role, familiaId: number | null, official?: false];

const ROWS: Row[] = [
  ["Valeria", "Montoya", "president", 5],
  ["Andrés", "Salazar", "officer", 1],
  ["Camila", "Navarro", "officer", 2],
  ["Lucía", "Cárdenas", "officer", 3],
  ["Mateo", "Ibarra", "officer", 4],
  ["Diego", "Paredes", "chair", 1],
  ["Sofía", "Arellano", "chair", 2],
  ["Javier", "Quintero", "chair", 3],
  ["Isabela", "Fuentes", "chair", 4],
  ["Gabriel", "Ochoa", "big", 1],
  ["Natalia", "Herrera", "big", 1],
  ["Emilio", "Vargas", "big", 1],
  ["Renata", "Delgado", "big", 2],
  ["Tomás", "Aguilar", "big", 2],
  ["Mariana", "Solís", "big", 2],
  ["Daniela", "Reyes", "big", 3],
  ["Adrián", "Cortés", "big", 3],
  ["Paola", "Benítez", "big", 3],
  ["Sebastián", "Ramos", "big", 4],
  ["Ximena", "Duarte", "big", 4],
  ["Nicolás", "Peña", "big", 4],
  ["Alejandra", "Mejía", "big", 5],
  ["Rodrigo", "Campos", "big", 5],
  ["Fernanda", "Rosales", "big", 5],
  ["Luis", "Castañeda", "little", 1],
  ["Ana Lucía", "Torres", "little", 1],
  ["Kevin", "Nguyen", "little", 1],
  ["Brenda", "Villarreal", "little", 1],
  ["Óscar", "Treviño", "little", 1],
  ["Jasmine", "Lara", "little", 1],
  ["Marco", "Esquivel", "little", 1],
  ["Valentina", "Robles", "little", 2],
  ["Carlos", "Zamora", "little", 2],
  ["Itzel", "Morales", "little", 2],
  ["Ethan", "Garza", "little", 2],
  ["Daniel", "Soto", "little", 2],
  ["Gisselle", "Medina", "little", 2],
  ["Andrea", "Leal", "little", 2],
  ["Bryan", "Salinas", "little", 3],
  ["Melissa", "Cantú", "little", 3],
  ["Joaquín", "Rivas", "little", 3],
  ["Karla", "Beltrán", "little", 3],
  ["Samuel", "Ortega", "little", 3],
  ["Priscila", "Ávila", "little", 3],
  ["Iván", "Rangel", "little", 3],
  ["Alexa", "Moreno", "little", 4],
  ["Héctor", "Luna", "little", 4],
  ["Yesenia", "Cabrera", "little", 4],
  ["Julian", "Ponce", "little", 4],
  ["Sarahi", "Guerra", "little", 4],
  ["Erick", "Montes", "little", 4],
  ["Abril", "Navarrete", "little", 4],
  ["Cristian", "Barrera", "little", 5],
  ["Daniela", "Ibáñez", "little", 5],
  ["Fernando", "Olvera", "little", 5],
  ["Monserrat", "Pineda", "little", 5],
  ["Alan", "Serrano", "little", 5],
  ["Lorena", "Vega", "little", 5],
  ["Ricardo", "Tapia", "little", 5],
  ["Miguel Ángel", "Ríos", "little", null, false],
  ["Paulina", "Escobar", "little", 2, false],
  ["Jesús", "Carrillo", "little", null, false],
  ["Tania", "Bravo", "little", 4, false],
  ["Omar", "Saucedo", "little", null, false],
];

function usernameOf(first: string, last: string): string {
  const ascii = (s: string) => s.normalize("NFD").replace(/[^A-Za-z]/g, "").toLowerCase();
  return `${ascii(first).charAt(0)}${ascii(last)}`;
}

export const MEMBERS: Member[] = ROWS.map(([firstName, lastName, role, familiaId, official], i) => ({
  id: i + 1,
  username: usernameOf(firstName, lastName),
  firstName,
  lastName,
  role,
  familiaId,
  isOfficialMember: official !== false,
}));

export const VIEWER_USERNAME = "dreyes";
