import { describe, expect, it } from "vitest";
import {
  FIRST_LAUNCH_DELAY_MS,
  SHOW_INTERVAL_MS,
  checkSupportOnVisit,
  isSupportDue,
  parseSupportState,
  turnOffSupport,
} from "./support-notice.ts";

const DAY = 24 * 60 * 60 * 1000;
const T0 = 1_000_000_000_000;

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    clear: () => map.clear(),
    key: () => null,
    get length() {
      return map.size;
    },
  } as Storage;
}

describe("support notice rules", () => {
  it("waits two weeks after the first visit", () => {
    const s = { firstSeen: T0, lastShown: null, optOut: false };
    expect(isSupportDue(s, T0 + FIRST_LAUNCH_DELAY_MS - 1)).toBe(false);
    expect(isSupportDue(s, T0 + FIRST_LAUNCH_DELAY_MS)).toBe(true);
  });

  it("shows at most once every 180 days", () => {
    const shown = T0 + FIRST_LAUNCH_DELAY_MS;
    const s = { firstSeen: T0, lastShown: shown, optOut: false };
    expect(isSupportDue(s, shown + SHOW_INTERVAL_MS - 1)).toBe(false);
    expect(isSupportDue(s, shown + SHOW_INTERVAL_MS)).toBe(true);
  });

  it("the opt-out is permanent", () => {
    expect(
      isSupportDue(
        { firstSeen: T0, lastShown: null, optOut: true },
        T0 + 1000 * DAY,
      ),
    ).toBe(false);
  });

  it("ignores damaged storage", () => {
    expect(parseSupportState("not json")).toEqual({
      firstSeen: null,
      lastShown: null,
      optOut: false,
    });
    expect(parseSupportState("[1]")).toEqual({
      firstSeen: null,
      lastShown: null,
      optOut: false,
    });
    expect(
      parseSupportState('{"firstSeen":"x","lastShown":-1,"optOut":"yes"}'),
    ).toEqual({
      firstSeen: null,
      lastShown: null,
      optOut: false,
    });
  });

  it("records a visit, shows once when due, and respects the opt-out", () => {
    const storage = memoryStorage();
    expect(checkSupportOnVisit(storage, T0)).toBe(false);
    expect(checkSupportOnVisit(storage, T0 + FIRST_LAUNCH_DELAY_MS)).toBe(true);
    expect(checkSupportOnVisit(storage, T0 + FIRST_LAUNCH_DELAY_MS + DAY)).toBe(
      false,
    );
    turnOffSupport(storage);
    expect(checkSupportOnVisit(storage, T0 + 1000 * DAY)).toBe(false);
  });
});
