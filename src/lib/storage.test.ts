import { beforeEach, describe, expect, it, vi } from "vitest";
import { createStorage, removeLegacyData } from "./storage";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: vi.fn((key: string, value: string) => void data.set(key, value)),
    removeItem: (key: string) => void data.delete(key),
  };
}

const parse = (value: unknown) =>
  typeof value === "object" && value !== null && "n" in value && typeof value.n === "number"
    ? { n: value.n }
    : null;

beforeEach(() => vi.spyOn(console, "warn").mockImplementation(() => {}));

describe("createStorage", () => {
  it("round-trips a value", () => {
    const storage = createStorage(parse, () => fakeStorage())!;
    expect(storage.getItem("missing")).toBeNull();
    const backend = fakeStorage();
    const saved = createStorage(parse, () => backend)!;
    saved.setItem("k", { state: { n: 1 }, version: 1 });
    expect(saved.getItem("k")).toEqual({ state: { n: 1 }, version: 1 });
  });

  it.each([
    ["broken JSON", "{oops"],
    ["a bare value", "42"],
    ["the wrong shape", '{"state":{"n":"1"},"version":1}'],
    ["null", "null"],
  ])("ignores %s", (_, raw) => {
    const storage = createStorage(parse, () => fakeStorage({ k: raw }))!;
    expect(storage.getItem("k")).toBeNull();
  });

  it("keeps working when storage is full", () => {
    const backend = fakeStorage();
    backend.setItem.mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    const storage = createStorage(parse, () => backend)!;
    expect(() => storage.setItem("k", { state: { n: 1 } })).not.toThrow();
  });

  it("keeps working when storage is blocked", () => {
    const storage = createStorage(parse, () => {
      throw new DOMException("blocked", "SecurityError");
    })!;
    expect(storage.getItem("k")).toBeNull();
    expect(() => storage.setItem("k", { state: { n: 1 } })).not.toThrow();
  });
});

describe("removeLegacyData", () => {
  it("removes only the old app's keys", () => {
    const backend = fakeStorage({
      "typing-test-store": "{}",
      "typing-history": "[]",
      "personal-best": "70",
      theme: '"ultraViolet"',
      "typesonic:settings": "{}",
      other: "x",
    });
    removeLegacyData(() => backend);
    expect([...backend.data.keys()]).toEqual(["typesonic:settings", "other"]);
  });
});
