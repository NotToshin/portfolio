import {
  createPrivateKey,
  createPublicKey,
  scrypt,
  sign,
  verify,
  randomBytes,
} from "node:crypto";
import verifier from "./verifier.json";

// Only the verification key is deployed. A successful login derives the
// signing key in memory, so instances can verify sessions without sharing state.
const key = createPublicKey({
  key: Buffer.from(verifier.key, "base64"),
  type: "spki",
  format: "der",
});
export const lifetime = 8 * 60 * 60;
export function valid(session = "") {
  const [expiry, nonce, signature] = session.split(".");
  if (!nonce || !signature || !(Number(expiry) > Date.now())) return false;
  return verify(
    null,
    Buffer.from(expiry + "." + nonce),
    key,
    Buffer.from(signature, "base64url"),
  );
}
export async function authenticate(email: string, password: string) {
  const seed = await new Promise<Buffer>((resolve, reject) => {
    scrypt(
      JSON.stringify([email.trim().toLowerCase(), password]),
      verifier.salt,
      32,
      { N: 65536, r: 8, p: 2, maxmem: 96 * 1024 * 1024 },
      (err, bytes) => (err ? reject(err) : resolve(bytes)),
    );
  });
  const secret = createPrivateKey({
    key: Buffer.concat([
      Buffer.from("302e020100300506032b657004220420", "hex"),
      seed,
    ]),
    format: "der",
    type: "pkcs8",
  });
  const message =
    String(Date.now() + lifetime * 1000) +
    "." +
    randomBytes(16).toString("base64url");
  const session =
    message +
    "." +
    sign(null, Buffer.from(message), secret).toString("base64url");
  return valid(session) ? session : null;
}
