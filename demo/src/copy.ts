import { readLang } from "./host/lang";

/** The demo's words in both languages. Sergio writes the copy; `placeholder` marks each one still open. */
interface Label {
  en: string;
  es: string;
  placeholder?: true;
}

const label = (en: string, es: string): Label => ({ en, es, placeholder: true });
const final = (en: string, es: string): Label => ({ en, es });

export const COPY = {
  skipToContent: label("Skip to main content", "Saltar al contenido principal"),
  streakWeeks: label("Activity, last 16 weeks", "Actividad, últimas 16 semanas"),

  titleLogin: final("Login | HBSA", "Iniciar sesión | HBSA"),
  titleDuo: final("Two-Factor Authentication | HBSA", "Autenticación de dos factores | HBSA"),
  loginHeading: label("Welcome Back, Racer", "Welcome Back, Racer"),
  loginIntro: final("Login to access your Alpfa Points dashboard", "Inicie sesión para entrar a su panel de Alpfa Points"),
  loginUsername: final("Username", "Usuario"),
  loginUsernameHint: final("Enter your username", "Escriba su usuario"),
  loginPassword: final("Password", "Contraseña"),
  loginPasswordHint: final("Enter your password", "Escriba su contraseña"),
  loginStart: label("Start Your Engine", "Start Your Engine"),
  demoNote: final("Demo: This'll take care of itself", "Demo: No se preocupe, nada se manda."),
  loginJoin: final("Not a member yet? Contact an HBSA officer to join!", "¿Aún no es miembro? ¡Contacte a la directiva de HBSA para unirse!"),
  duoHeading: final("Two-Factor Authentication", "Autenticación de dos factores"),
  duoIntro: final("Verify your identity with Duo", "Verifique su identidad con Duo"),
  duoSending: final("Sending a Duo Push to your phone…", "Enviando una notificación push de Duo a su teléfono…"),
  duoApproved: final("Approved. Signing you in…", "Aprobado. Iniciando sesión…"),
  duoDevice: final("iPhone ending in ••42", "iPhone terminado en ••42"),
} as const;

/** Fixed for the life of the page, so one render never mixes languages. */
export const LANG = readLang();

export const t = (key: keyof typeof COPY): string => COPY[key][LANG];
