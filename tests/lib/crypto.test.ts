import { afterEach, expect, test } from "vitest";
import { decrypt, encrypt } from "@/lib/crypto";

// Fixed 32-byte test key (base64). The key is read at call time, so setting it here is enough.
const TEST_KEY = "25tOsfdoEM5BNHGTuxXONRImhPEbpP5tBpmBVE2nnmU=";
process.env.TOKEN_ENCRYPTION_KEY = TEST_KEY;

afterEach(() => {
  process.env.TOKEN_ENCRYPTION_KEY = TEST_KEY;
});

test("round-trips", () => {
  expect(decrypt(encrypt("secret-token"))).toBe("secret-token");
});

test("random IV: same input, different output", () => {
  expect(encrypt("a")).not.toBe(encrypt("a"));
});

test("tampered ciphertext throws", () => {
  const [iv, tag] = encrypt("a").split(".");
  expect(() => decrypt([iv, tag, Buffer.from("zz").toString("base64")].join("."))).toThrow();
});

test("truncated auth tag throws", () => {
  const [iv, tag, ct] = encrypt("a").split(".");
  const shortTag = Buffer.from(tag, "base64").subarray(0, 4).toString("base64");
  expect(() => decrypt([iv, shortTag, ct].join("."))).toThrow();
});

test("missing key throws", () => {
  delete process.env.TOKEN_ENCRYPTION_KEY;
  expect(() => encrypt("a")).toThrow(/TOKEN_ENCRYPTION_KEY/);
});

test("non-32-byte key throws", () => {
  process.env.TOKEN_ENCRYPTION_KEY = Buffer.alloc(16).toString("base64");
  expect(() => encrypt("a")).toThrow(/32 bytes/);
});
