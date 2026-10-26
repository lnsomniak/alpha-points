import { readLang } from "./host/lang";

/** Labels the original app never had. Sergio writes the final copy; `placeholder` marks each one still open. */
interface Label {
  en: string;
  es: string;
  placeholder?: true;
}

const label = (en: string, es: string): Label => ({ en, es, placeholder: true });
const final = (en: string, es: string): Label => ({ en, es });

export const COPY = {
  skipToContent: label("Skip to main content", "Saltar al contenido principal"),
  demoNote: final("Demo: This'll take care of itself", "Demo: No se preocupe, nada se manda."),
  duoSending: label("Sending a Duo Push to your phone…", "Enviando una notificación Duo a tu teléfono…"),
  duoApproved: label("Approved. Signing you in…", "Aprobado. Iniciando sesión…"),
  duoDevice: label("iPhone ending in ••42", "iPhone terminado en ••42"),
  signedIn: label("Signed in as", "Sesión iniciada como"),
  streakWeeks: label("Activity, last 16 weeks", "Actividad, últimas 16 semanas"),
} as const;

/** Fixed for the life of the page, so one render never mixes languages. */
export const LANG = readLang();

export const t = (key: keyof typeof COPY): string => COPY[key][LANG];
