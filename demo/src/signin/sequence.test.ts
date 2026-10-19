import { describe, expect, it } from "vitest";
import { MASK_LENGTH, changePoints, frameAt, isStill, nextChangeAfter, settledLogin, startsSignedIn } from "./sequence";

const USER = "dreyes".length;

describe("sign-in sequence", () => {
  it("starts on an empty login screen", () => {
    expect(frameAt(0, USER)).toEqual({ stage: "login", typedUser: 0, typedMask: 0, pressed: false });
  });

  it("types the username, then the mask, then presses, then runs Duo, in that order", () => {
    const frames = [0, ...changePoints(USER)].map((ms) => frameAt(ms, USER));
    const userDone = frames.findIndex((f) => f.typedUser === USER);
    const maskStarted = frames.findIndex((f) => f.typedMask > 0);
    const pressed = frames.findIndex((f) => f.pressed);
    const sent = frames.findIndex((f) => f.stage === "duo-sent");
    const approved = frames.findIndex((f) => f.stage === "duo-approved");
    const signedIn = frames.findIndex((f) => f.stage === "signed-in");
    expect(userDone).toBeLessThan(maskStarted);
    expect(frames[pressed - 1]!.typedMask).toBe(MASK_LENGTH);
    expect([pressed, sent, approved, signedIn]).toEqual([pressed, pressed + 1, pressed + 2, pressed + 3]);
    expect(signedIn).toBe(frames.length - 1);
  });

  it("changes one thing at a time: each point moves the frame", () => {
    const points = changePoints(USER);
    for (const ms of points) expect(frameAt(ms, USER)).not.toEqual(frameAt(ms - 1, USER));
  });

  it("takes three to four seconds from the first keystroke to the dashboard", () => {
    const points = changePoints(USER);
    const total = points[points.length - 1]!;
    expect(total).toBeGreaterThanOrEqual(3000);
    expect(total).toBeLessThanOrEqual(4000);
  });

  it("stops scheduling once signed in", () => {
    const last = changePoints(USER).at(-1)!;
    expect(nextChangeAfter(last, USER)).toBeNull();
    expect(nextChangeAfter(0, USER)).toBe(changePoints(USER)[0]);
  });

  it("settles a filled, unpressed login screen", () => {
    expect(settledLogin(USER)).toEqual({ stage: "login", typedUser: USER, typedMask: MASK_LENGTH, pressed: false });
  });
});

describe("flags", () => {
  it("opens on the dashboard for ?welcomed, ?still and reduced motion", () => {
    expect(startsSignedIn("", false)).toBe(false);
    expect(startsSignedIn("?welcomed", false)).toBe(true);
    expect(startsSignedIn("?still", false)).toBe(true);
    expect(startsSignedIn("", true)).toBe(true);
  });

  it("treats only ?still and reduced motion as still", () => {
    expect(isStill("?welcomed", false)).toBe(false);
    expect(isStill("?still", false)).toBe(true);
    expect(isStill("", true)).toBe(true);
  });
});
