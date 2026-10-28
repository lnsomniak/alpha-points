import { readLang } from "./host/lang";
import type { FamiliaEventId, MilestoneId, Reason, Role, RubricCategory, RubricId, SpecialEventId, TxnCategory } from "./data/types";

/** The demo's words in both languages, as Sergio approved them. */
interface Label {
  en: string;
  es: string;
}

const final = (en: string, es: string): Label => ({ en, es });

export const COPY = {
  skipToContent: final("Skip to main content", "Saltar al contenido principal"),
  navLabel: final("Main", "Principal"),
  navLeaderboard: final("Leaderboard", "Clasificación"),
  navDashboard: final("Dashboard", "Panel"),
  navLogout: final("Logout", "Cerrar sesión"),
  navLogin: final("Login", "Iniciar sesión"),
  titleHome: final("Home | HBSA", "Inicio | HBSA"),
  titleLeaderboard: final("Leaderboard | HBSA", "Clasificación | HBSA"),
  titleDashboard: final("Dashboard | HBSA", "Panel | HBSA"),
  titleTransactions: final("My Transactions | HBSA", "Mi historial de puntos | HBSA"),

  titleLogin: final("Login | HBSA", "Iniciar sesión | HBSA"),
  titleDuo: final("Two-Factor Authentication | HBSA", "Autenticación de dos factores | HBSA"),
  loginHeading: final("Welcome Back, Racer", "¡Qué gusto verle otra vez, piloto!"),
  loginIntro: final("Login to access your Alpfa Points dashboard", "Inicie sesión para entrar a su panel de Alpfa Points"),
  loginUsername: final("Username", "Usuario"),
  loginUsernameHint: final("Enter your username", "Escriba su usuario"),
  loginPassword: final("Password", "Contraseña"),
  loginPasswordHint: final("Enter your password", "Escriba su contraseña"),
  loginStart: final("Start Your Engine", "Encienda el motor"),
  demoNote: final("Demo: This'll take care of itself", "Demo: No se preocupe, nada se manda."),
  loginJoin: final("Not a member yet? Contact an HBSA officer to join!", "¿Aún no es miembro? ¡Contacte a la directiva de HBSA para unirse!"),
  duoHeading: final("Two-Factor Authentication", "Autenticación de dos factores"),
  duoIntro: final("Verify your identity with Duo", "Verifique su identidad con Duo"),
  duoSending: final("Sending a Duo Push to your phone…", "Enviando una notificación push de Duo a su teléfono…"),
  duoApproved: final("Approved. Signing you in…", "Aprobado. Iniciando sesión…"),
  duoDevice: final("iPhone ending in ••42", "iPhone terminado en ••42"),

  dashWelcome: final("Welcome back, {name}! 🏎️", "¡Qué gusto verle otra vez, {name}! 🏎️"),
  dashRacingFor: final("Racing for {familia}", "Al volante por {familia}"),
  dashRole: final("Role:", "Rol:"),
  streakTitle: final("Activity Streak", "Racha de actividad"),
  streakSemester: final("This Semester:", "Este semestre:"),
  streakInactive: final("● Inactive this week", "● Sin actividad esta semana"),
  streakStart: final("16 weeks ago", "Hace 16 semanas"),
  streakWeeks: final("Activity, last 16 weeks", "Actividad de las últimas 16 semanas"),
  weekPoints: final("+{n} pts", "+{n} pts"),
  weekNone: final("No activity", "Sin actividad"),
  streakNow: final("Now", "Ahora"),
  statTotal: final("Total Points", "Puntos totales"),
  statRank: final("Your Rank", "Su posición"),
  milestoneNone: final("Getting Started", "Calentando motores"),
  statFamilia: final("Familia Points", "Puntos de la Familia"),
  statNoFamilia: final("No Familia", "Sin Familia"),
  progressTo: final("Progress to {emoji} {milestone}", "Rumbo a {emoji} {milestone}"),
  pointsToGo: final("{n} pts to go", "Faltan {n} pts"),
  historyTitle: final("📊 Activity History", "📊 Historial de actividad"),
  addedBy: final("• Added by {name}", "• Registrado por {name}"),
  viewAll: final("View All Transactions →", "Ver mi historial completo →"),
  familiaTop: final("Top performers in your Familia:", "Los mejores de su Familia:"),
  you: final("(You)", "(Usted)"),
  familiaTotal: final("Familia Total:", "Total de la Familia:"),
  points: final("{n} pts", "{n} pts"),

  rubricTitle: final("🏆 Points Rubric", "🏆 Cómo ganar puntos"),
  rubricIntro: final("Here's how you can earn points:", "Así puede ganar puntos:"),
  rubricMax: final("Max {n}/semester", "Máx. {n} por semestre"),
  rubricQuestions: final("Questions? Ask your Big or an Officer!", "¿Preguntas? ¡Consulte a su Big o a la directiva!"),

  weekRange: final("{start} - {end}", "{start} - {end}"),
  weekLabel: final("{start} - {end}: {status}", "{start} - {end}: {status}"),
  eventChip: final("📅 {event} • {date}", "📅 {event} • {date}"),
  reasonAttended: final("Attended {atEvent}", "Asistió {atEvent}"),

  lbTitle: final("🏆 Leaderboard", "🏆 Clasificación"),
  lbIndividual: final("Individual Rankings", "Clasificación individual"),
  ptsUnit: final("pts", "pts"),
  familiaRace: final("🏁 Familia Race", "🏁 Gran Premio de Familias"),

  txTitle: final("📊 Transaction History", "📊 Mi historial de puntos"),
  txBack: final("← Back to Dashboard", "← Volver al panel"),
  txDate: final("Date", "Fecha"),
  txReason: final("Reason", "Motivo"),
  txCategory: final("Category", "Categoría"),
  txAddedBy: final("Added By", "Registrado por"),
  txPoints: final("Points", "Puntos"),
  txSystem: final("System", "Sistema"),
  txTotal: final("Total: {amount}", "Total: {amount}"),

  homeTagline: final("Earn points. Compete with your Familia. Rise to the top.", "Sume puntos. Corra con su Familia. Suba al podio."),
  homeMembers: final("Active Members", "Miembros activos"),
  homeFamilias: final("Familias", "Familias"),
  homeTop: final("🏆 Top Performers", "🏆 Los mejores"),
  homeViewAll: final("View Full Leaderboard →", "Ver la clasificación completa →"),
} as const;

interface Plural {
  en: { one: string; other: string };
  es: { one: string; other: string };
}

export const PLURALS = {
  streakActive: { en: { one: "🔥 {n} week active", other: "🔥 {n} weeks active" }, es: { one: "🔥 {n} semana activa", other: "🔥 {n} semanas activas" } },
  members: { en: { one: "{n} member", other: "{n} members" }, es: { one: "{n} miembro", other: "{n} miembros" } },
  membersParen: { en: { one: "({n} member)", other: "({n} members)" }, es: { one: "({n} miembro)", other: "({n} miembros)" } },
  pointsCount: { en: { one: "{n} point", other: "{n} points" }, es: { one: "{n} punto", other: "{n} puntos" } },
} satisfies Record<string, Plural>;

export const ROLES: Record<Role, Label> = {
  little: final("Little", "Little"),
  big: final("Big", "Big"),
  chair: final("Chair", "Coordinación"),
  officer: final("Officer", "Directiva"),
  president: final("President", "Presidencia"),
  admin: final("Admin", "Admin"),
};

export const MILESTONES: Record<MilestoneId, Label> = {
  rookie: final("Rookie", "Debutante"),
  bronze: final("Bronze", "Bronce"),
  silver: final("Silver", "Plata"),
  gold: final("Gold", "Oro"),
  legend: final("Legend", "Leyenda"),
};

export const CATEGORIES: Record<TxnCategory, Label> = {
  event: final("Event Attendance", "Asistencia a eventos"),
  familia: final("Familia Activity", "Actividad de Familia"),
  leadership: final("Leadership Bonus", "Bono de liderazgo"),
  special: final("Special Recognition", "Reconocimiento especial"),
  adjustment: final("Manual Adjustment", "Ajuste manual"),
  penalty: final("Penalty", "Penalización"),
};

export const RUBRIC_GROUPS: Record<RubricCategory, Label> = {
  attendance: final("📅 Attendance", "📅 Asistencia"),
  participation: final("🙋 Participation", "🙋 Participación"),
  leadership: final("⭐ Leadership", "⭐ Liderazgo"),
  social: final("💬 Social", "💬 Social"),
  special: final("🎉 Special", "🎉 Especial"),
};

export const RUBRIC_TEXT: Record<RubricId, { name: Label; description: Label }> = {
  attendMeeting: { name: final("Attend General Meeting", "Asistir a la Reunión General"), description: final("Show up and sign in at GBMs", "Llegar y registrarse en las reuniones generales") },
  attendSpecial: { name: final("Attend Special Event", "Asistir a un evento especial"), description: final("Career panels, workshops, etc.", "Paneles de carrera, talleres, etc.") },
  attendFamilia: { name: final("Attend Familia Event", "Asistir a un evento de Familia"), description: final("Familia dinners, study sessions", "Cenas de Familia, sesiones de estudio") },
  bringFriend: { name: final("Bring a Friend", "Traer a alguien nuevo"), description: final("First-time guest at any event", "Su primera visita a cualquier evento") },
  askQuestion: { name: final("Ask a Question", "Hacer una pregunta"), description: final("At panels or speaker events", "En paneles o charlas con invitados") },
  socialPost: { name: final("Social Media Post", "Publicar en redes sociales"), description: final("Tag @HBSA in event posts", "Etiquetar a @HBSA en publicaciones de eventos") },
  leadWorkshop: { name: final("Lead a Workshop", "Dirigir un taller"), description: final("Present or facilitate", "Presentar o facilitar") },
  committee: { name: final("Committee Work", "Trabajo en comité"), description: final("Active committee participation", "Participación activa en un comité") },
  mentor: { name: final("Mentor a Member", "Dar mentoría a un miembro"), description: final("Bigs mentoring Littles", "Bigs dando mentoría a Littles") },
  bonding: { name: final("Familia Bonding", "Convivencia de Familia"), description: final("Attend familia hangouts", "Asistir a reuniones informales de la Familia") },
  tabling: { name: final("Help at Tabling", "Ayudar en la mesa informativa"), description: final("Recruitment or info sessions", "Reclutamiento o sesiones informativas") },
  perfect: { name: final("Perfect Attendance", "Asistencia perfecta"), description: final("All GBMs in a month", "Todas las reuniones generales del mes") },
  officerRec: { name: final("Officer Recognition", "Reconocimiento de la directiva"), description: final("Above and beyond contribution", "Una contribución que va más allá") },
};

/** Fixed for the life of the page, so one render never mixes languages. */
export const LANG = readLang();

export type CopyKey = keyof typeof COPY;

/** An event's name for its chip, and the form "Attended …" takes: Spanish carries the article ("a la", "al"). */
interface EventWords {
  name: Label;
  at: Label;
}

const eventWords = (en: string, esName: string, esAt: string): EventWords => ({ name: final(en, esName), at: final(en, esAt) });

export const MEETING_WORDS: EventWords = eventWords("General Meeting {n}", "Reunión General {n}", "a la Reunión General {n}");

export const SPECIAL_WORDS: Record<SpecialEventId, EventWords> = {
  welcome: eventWords("Welcome Week Kickoff", "Inicio de la Semana de Bienvenida", "al Inicio de la Semana de Bienvenida"),
  career: eventWords("Career Panel Night", "Noche de Panel de Carreras", "a la Noche de Panel de Carreras"),
  olympics: eventWords("Familia Olympics", "Olimpiadas de Familia", "a las Olimpiadas de Familia"),
  resume: eventWords("Resume Workshop", "Taller de Currículum", "al Taller de Currículum"),
  alumni: eventWords("Alumni Networking Night", "Noche de Networking con Exalumnos", "a la Noche de Networking con Exalumnos"),
};

export const FAMILIA_EVENT_NAMES: Record<FamiliaEventId, Label> = {
  dinner: final("{familia} Dinner", "Cena de {familia}"),
  study: final("{familia} Study Night", "Noche de estudio de {familia}"),
};

export const REASONS: Record<Exclude<Reason["kind"], "attended" | "familiaEvent">, Label> = {
  friend: final("Brought a friend to meeting", "Trajo a alguien nuevo a la reunión"),
  mentored: final("Mentored a Little", "Dio mentoría a un Little"),
  committee: final("Committee work", "Trabajo en comité"),
  noShow: final("No-show after RSVP", "No asistió tras confirmar"),
  ledWorkshop: final("Led the Resume Workshop", "Dirigió el Taller de Currículum"),
};

export const FAMILIA_EVENT_REASONS: Record<FamiliaEventId, Label> = {
  dinner: final("Attended Familia Dinner", "Asistió a la cena de Familia"),
  study: final("Attended Familia Study Night", "Asistió a la noche de estudio de Familia"),
};

export type Vars = Record<string, string | number>;

/** Fills `{slot}`s; a slot with no value stays visible, so a missing one shows up in review and tests. */
export const fillText = (template: string, vars: Vars = {}): string =>
  template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in vars ? String(vars[name]) : slot));

export const say = (l: Label, vars?: Vars): string => fillText(l[LANG], vars);

export const t = (key: CopyKey, vars?: Vars): string => say(COPY[key], vars);

const pluralRules = new Intl.PluralRules(LANG);

export const tp = (key: keyof typeof PLURALS, n: number): string => {
  const forms = PLURALS[key][LANG];
  return fillText(pluralRules.select(n) === "one" ? forms.one : forms.other, { n });
};

/** The raw template, for a caller that places elements into its slots. */
export const template = (key: CopyKey): string => COPY[key][LANG];
