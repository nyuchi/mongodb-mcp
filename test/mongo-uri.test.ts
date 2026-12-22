import { afterEach, describe, expect, it, vi } from "vitest";
import { hasMongoUri, mongoUri } from "../src/mongo-uri";

const SHARED = "mongodb://shared.test:27017";
const OWN = "mongodb://own.test:27017";
const store = (get: () => Promise<string>) => ({ get });

afterEach(() => vi.restoreAllMocks());

describe("mongoUri", () => {
  it("prefers the shared secret over the worker's own", async () => {
    const env = { MUKOKO_MONGODB_RW_URI: store(async () => `${SHARED}\n`), MONGODB_URI: OWN };
    expect(await mongoUri(env)).toBe(SHARED);
  });

  it("uses the worker's own secret when there is no binding", async () => {
    expect(await mongoUri({ MONGODB_URI: OWN })).toBe(OWN);
  });

  it("falls back when the store can't be read or is empty, without logging a value", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const broken = store(async () => {
      throw new Error("secret not found");
    });
    expect(await mongoUri({ MUKOKO_MONGODB_RW_URI: broken, MONGODB_URI: OWN })).toBe(OWN);
    const empty = store(async () => " ");
    expect(await mongoUri({ MUKOKO_MONGODB_RW_URI: empty, MONGODB_URI: OWN })).toBe(OWN);
    expect(warn).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(warn.mock.calls)).not.toContain("mongodb://");
  });

  it("throws when nothing is configured", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(mongoUri({})).rejects.toThrow("No MongoDB connection string");
    await expect(mongoUri({ MUKOKO_MONGODB_RW_URI: store(async () => "") })).rejects.toThrow(
      "No MongoDB connection string",
    );
  });
});

describe("hasMongoUri", () => {
  it("is true for either source", () => {
    expect(hasMongoUri({})).toBe(false);
    expect(hasMongoUri({ MONGODB_URI: OWN })).toBe(true);
    expect(hasMongoUri({ MUKOKO_MONGODB_RW_URI: store(async () => SHARED) })).toBe(true);
  });
});
