export type Stage = "login" | "duo-sent" | "duo-approved" | "signed-in";

export interface Frame {
  stage: Stage;
  typedUser: number;
  typedMask: number;
  pressed: boolean;
}

export const MASK_LENGTH = 10;

const USER_START = 300;
const USER_STEP = 90;
const MASK_PAUSE = 200;
const MASK_STEP = 60;
const PRESS_PAUSE = 250;
const DUO_PAUSE = 250;
const DUO_WAIT = 900;
const APPROVED_HOLD = 600;

/** The moments the sign-in frame changes, in ms from the start, for a username of `userLength`. */
export function changePoints(userLength: number): number[] {
  const points: number[] = [];
  for (let i = 1; i <= userLength; i++) points.push(USER_START + i * USER_STEP);
  const maskStart = USER_START + userLength * USER_STEP + MASK_PAUSE;
  for (let i = 1; i <= MASK_LENGTH; i++) points.push(maskStart + i * MASK_STEP);
  const press = maskStart + MASK_LENGTH * MASK_STEP + PRESS_PAUSE;
  const duoSent = press + DUO_PAUSE;
  const approved = duoSent + DUO_WAIT;
  points.push(press, duoSent, approved, approved + APPROVED_HOLD);
  return points;
}

/** The frame `ms` after the sequence starts: pure, so timing is tested without timers. */
export function frameAt(ms: number, userLength: number): Frame {
  const points = changePoints(userLength);
  const passed = points.filter((p) => p <= ms).length;
  const typedUser = Math.min(passed, userLength);
  const typedMask = Math.min(Math.max(passed - userLength, 0), MASK_LENGTH);
  const after = passed - userLength - MASK_LENGTH;
  const stages: Stage[] = ["login", "login", "duo-sent", "duo-approved", "signed-in"];
  return {
    stage: stages[Math.max(after, 0)] ?? "signed-in",
    typedUser,
    typedMask,
    pressed: after >= 1,
  };
}

/** The next change after `ms`, or null once signed in. */
export function nextChangeAfter(ms: number, userLength: number): number | null {
  return changePoints(userLength).find((p) => p > ms) ?? null;
}

/** The login screen at rest, fully filled: what `?still` and reduced motion show after Logout. */
export function settledLogin(userLength: number): Frame {
  return { stage: "login", typedUser: userLength, typedMask: MASK_LENGTH, pressed: false };
}

/** `?welcomed`, `?still` and reduced motion all open on the dashboard. */
export function startsSignedIn(search: string, reducedMotion: boolean): boolean {
  const params = new URLSearchParams(search);
  return params.has("welcomed") || isStill(search, reducedMotion);
}

export function isStill(search: string, reducedMotion: boolean): boolean {
  return reducedMotion || new URLSearchParams(search).has("still");
}
