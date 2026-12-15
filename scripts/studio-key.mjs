// Read two newline-separated values via stdin. Never store credentials.
import {
  createPrivateKey,
  createPublicKey,
  randomBytes,
  scryptSync,
} from "node:crypto";
import { writeFileSync, readFileSync } from "node:fs";
const [user, pass] = readFileSync(0, "utf8").split(/\r?\n/);
if (!user || !pass) throw Error("Email and password required");
const salt = randomBytes(24).toString("base64");
const seed = scryptSync(
  JSON.stringify([user.trim().toLowerCase(), pass]),
  salt,
  32,
  { N: 65536, r: 8, p: 2, maxmem: 96 * 1024 * 1024 },
);
const key = createPublicKey(
  createPrivateKey({
    key: Buffer.concat([
      Buffer.from("302e020100300506032b657004220420", "hex"),
      seed,
    ]),
    format: "der",
    type: "pkcs8",
  }),
)
  .export({ type: "spki", format: "der" })
  .toString("base64");
writeFileSync("app/studio/verifier.json", JSON.stringify({ key, salt }) + "\n");
