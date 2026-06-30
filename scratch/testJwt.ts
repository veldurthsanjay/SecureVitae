import jwt from "jsonwebtoken";
import dotenv from "dotenv";

// 1. Load the environment variables from .env.local
dotenv.config({ path: ".env.local" });

const secret = process.env.ADMIN_JWT_SECRET;
console.log("--------------------------------------------------");
console.log("🔑 [Storage Check] ADMIN_JWT_SECRET retrieved from env:", secret);
console.log("--------------------------------------------------");

if (!secret) {
  console.error("❌ ADMIN_JWT_SECRET is not defined in .env.local!");
  process.exit(1);
}

// 2. Simulate Sign-In: Sign a token
console.log("\n1. 🖋️  Signing token for admin session...");
const payload = { role: "admin", email: "sanjaysv@securevitae.in" };
const token = jwt.sign(payload, secret, { expiresIn: "8h" });
console.log("Generated Token:", token);

// 3. Simulate Verification: Verify a valid token
console.log("\n2. 🔍 Verifying the token with the correct secret key...");
try {
  const decoded = jwt.verify(token, secret);
  console.log("✅ Token is VALID! Decoded payload data:", decoded);
} catch (err: any) {
  console.error("❌ Verification failed:", err.message);
}

// 4. Simulate Hacking: Tampering with the token
console.log("\n3. 👾 Attacker attempts to modify the token payload...");
// Let's decode the token, split it, and change the payload to 'hacker'
const tokenParts = token.split(".");
const header = tokenParts[0];
const originalPayload = JSON.parse(Buffer.from(tokenParts[1], "base64").toString());

// Attacker tries to change their email in the token
const tamperedPayloadObj = { ...originalPayload, email: "attacker@malicious.com" };
const tamperedPayload = Buffer.from(JSON.stringify(tamperedPayloadObj))
  .toString("base64")
  .replace(/=/g, ""); // Remove padding to keep JWT format

const tamperedToken = `${header}.${tamperedPayload}.${tokenParts[2]}`;
console.log("Tampered Token: ", tamperedToken);

console.log("\n4. 🛡️  Verifying tampered token on the server...");
try {
  jwt.verify(tamperedToken, secret);
  console.log("❌ Uh oh! Attacker successfully bypassed verification!");
} catch (err: any) {
  console.log("✅ Attack BLOCKED! Server caught the tampering:", err.message);
}
console.log("--------------------------------------------------");
