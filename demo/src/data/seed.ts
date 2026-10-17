import type { Familia, IsoDate, Member, Role, RubricItem } from "./types";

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
  { name: "Attend General Meeting", description: "Show up and sign in at GBMs", points: 10, category: "attendance", maxPerSemester: null, order: 0 },
  { name: "Attend Special Event", description: "Career panels, workshops, etc.", points: 20, category: "attendance", maxPerSemester: null, order: 1 },
  { name: "Attend Familia Event", description: "Familia dinners, study sessions", points: 15, category: "attendance", maxPerSemester: null, order: 2 },
  { name: "Bring a Friend", description: "First-time guest at any event", points: 15, category: "participation", maxPerSemester: 5, order: 0 },
  { name: "Ask a Question", description: "At panels or speaker events", points: 5, category: "participation", maxPerSemester: null, order: 1 },
  { name: "Social Media Post", description: "Tag @HBSA in event posts", points: 5, category: "participation", maxPerSemester: 10, order: 2 },
  { name: "Lead a Workshop", description: "Present or facilitate", points: 50, category: "leadership", maxPerSemester: 4, order: 0 },
  { name: "Committee Work", description: "Active committee participation", points: 25, category: "leadership", maxPerSemester: null, order: 1 },
  { name: "Mentor a Member", description: "Bigs mentoring Littles", points: 30, category: "leadership", maxPerSemester: null, order: 2 },
  { name: "Familia Bonding", description: "Attend familia hangouts", points: 10, category: "social", maxPerSemester: null, order: 0 },
  { name: "Help at Tabling", description: "Recruitment or info sessions", points: 20, category: "social", maxPerSemester: 8, order: 1 },
  { name: "Perfect Attendance", description: "All GBMs in a month", points: 50, category: "special", maxPerSemester: 4, order: 0 },
  { name: "Officer Recognition", description: "Above and beyond contribution", points: 100, category: "special", maxPerSemester: null, order: 1 },
];

export interface ChapterEvent {
  name: string;
  date: IsoDate;
  points: number;
}

export const GENERAL_MEETINGS: ChapterEvent[] = [
  "2026-01-20", "2026-01-27", "2026-02-03", "2026-02-10", "2026-02-17", "2026-02-24",
  "2026-03-03", "2026-03-10", "2026-03-24", "2026-03-31", "2026-04-07", "2026-04-14",
  "2026-04-21",
].map((date, i) => ({ name: `General Meeting ${i + 1}`, date, points: 10 }));

export const SPECIAL_EVENTS: ChapterEvent[] = [
  { name: "Welcome Week Kickoff", date: "2026-01-15", points: 15 },
  { name: "Career Panel Night", date: "2026-02-12", points: 20 },
  { name: "Familia Olympics", date: "2026-02-28", points: 25 },
  { name: "Resume Workshop", date: "2026-03-05", points: 20 },
  { name: "Alumni Networking Night", date: "2026-04-02", points: 20 },
];

export const FAMILIA_EVENTS = [
  { label: "Dinner", date: "2026-02-06", points: 15 },
  { label: "Study Night", date: "2026-04-10", points: 15 },
] as const;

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
