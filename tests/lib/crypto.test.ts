import { expect, test } from "vitest";
import { decrypt, encrypt } from "@/lib/crypto";

// Fixed 32-byte test key (base64). The key is read at call time, so setting it here is enough.
process.env.TOKEN_ENCRYPTION_KEY = "25tOsfdoEM5BNHGTuxXONRImhPEbpP5tBpmBVE2nnmU=";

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
