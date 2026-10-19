/** Labels the original app never had. Sergio writes the final copy; `placeholder` marks each one still open. */
interface Label {
  en: string;
  es: string;
  placeholder: true;
}

const label = (en: string, es: string): Label => ({ en, es, placeholder: true });

export const COPY = {
  skipToContent: label("Skip to main content", "Saltar al contenido principal"),
  demoNote: label("Demo: this fills itself in. Nothing is sent.", "Demo: se llena sola. No se envía nada."),
  duoSending: label("Sending a Duo Push to your phone…", "Enviando una notificación Duo a tu teléfono…"),
  duoApproved: label("Approved. Signing you in…", "Aprobado. Iniciando sesión…"),
  duoDevice: label("iPhone ending in ••42", "iPhone terminado en ••42"),
  signedIn: label("Signed in as", "Sesión iniciada como"),
  streakWeeks: label("Activity, last 16 weeks", "Actividad, últimas 16 semanas"),
} as const;

export const t = (key: keyof typeof COPY): string => COPY[key].en;
