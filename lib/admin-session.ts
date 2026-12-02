const secret = process.env.ADMIN_SESSION_SECRET || "krishibondhu-admin-session-secret";
const sessionSeconds = 12 * 60 * 60;

export const ADMIN_SESSION_COOKIE = "kb_admin_session";
export const ADMIN_SESSION_MAX_AGE = sessionSeconds;

async function getKey() {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function toHex(buffer: ArrayBuffer) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function createAdminSessionToken() {
  const expiresAt = String(Date.now() + sessionSeconds * 1000);
  const signature = await crypto.subtle.sign(
    "HMAC",
    await getKey(),
    new TextEncoder().encode(expiresAt),
  );
  return `${expiresAt}.${toHex(signature)}`;
}

export async function verifyAdminSessionToken(token: string | undefined) {
  if (!token) return false;

  const [expiresAt, signatureHex] = token.split(".");
  if (!expiresAt || !/^[0-9a-f]{64}$/.test(signatureHex ?? "")) return false;

  const expiry = Number(expiresAt);
  if (!Number.isFinite(expiry) || expiry <= Date.now()) return false;

  const signature = new Uint8Array(
    (signatureHex.match(/.{2}/g) ?? []).map((byte) => Number.parseInt(byte, 16)),
  );

  return crypto.subtle.verify(
    "HMAC",
    await getKey(),
    signature,
    new TextEncoder().encode(expiresAt),
  );
}
