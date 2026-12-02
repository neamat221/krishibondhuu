export type AuthRole = "Farmer" | "Buyer" | "Expert" | "Admin";

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  district: string;
  role: AuthRole;
  passwordHash: string;
  createdAt: string;
};

export type SessionUser = Omit<StoredUser, "passwordHash">;

export const DEMO_EMAIL = "demo@krishibondhu.com";
export const DEMO_PASSWORD = "demo1234";

export const ADMIN_EMAIL = "admin@gmail.com";
export const ADMIN_USER: SessionUser = {
  id: "admin-user",
  name: "Admin User",
  email: ADMIN_EMAIL,
  phone: "",
  district: "",
  role: "Admin",
  createdAt: "2026-01-01T00:00:00.000Z",
};

export function isAdminUser(user: SessionUser | null) {
  return user?.role === "Admin" && user.email === ADMIN_EMAIL;
}

export function getLandingPath(user: SessionUser | null) {
  return isAdminUser(user) ? "/admin" : "/dashboard";
}

const USERS_KEY = "kb-users";
const SESSION_KEY = "kb-session";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function getStoredUsers(): StoredUser[] {
  const users = readJson<StoredUser[]>(USERS_KEY, []);
  return Array.isArray(users) ? users : [];
}

export function saveStoredUsers(users: StoredUser[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function toSessionUser(user: StoredUser): SessionUser {
  const sessionUser: Partial<StoredUser> = { ...user };
  delete sessionUser.passwordHash;
  return sessionUser as SessionUser;
}

const PBKDF2_ITERATIONS = 120_000;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

export async function hashPassword(
  password: string,
  saltHex?: string,
): Promise<string> {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    throw new Error(
      "Secure password hashing is not available in this browser context.",
    );
  }
  const salt = saltHex
    ? hexToBytes(saltHex)
    : crypto.getRandomValues(new Uint8Array(16));
  const saltBuffer = new ArrayBuffer(salt.byteLength);
  new Uint8Array(saltBuffer).set(salt);
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return `${bytesToHex(salt)}:${bytesToHex(new Uint8Array(derived))}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [saltHex] = stored.split(":");
  if (!saltHex) return false;
  return (await hashPassword(password, saltHex)) === stored;
}

export function getSession(): SessionUser | null {
  const session = readJson<SessionUser | null>(SESSION_KEY, null);
  if (!session || typeof session.email !== "string") return null;
  return session;
}

export function saveSession(user: SessionUser) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  window.localStorage.setItem("kb-name", user.name);
  window.localStorage.setItem("kb-role", user.role);
  window.localStorage.setItem("kb-email", user.email);
}

export function clearSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
  window.localStorage.removeItem("kb-name");
  window.localStorage.removeItem("kb-role");
  window.localStorage.removeItem("kb-email");
}

export async function ensureDemoUser() {
  if (typeof window === "undefined") return;
  const users = getStoredUsers();
  if (
    users.some(
      (user) => user.email.trim().toLowerCase() === DEMO_EMAIL.toLowerCase(),
    )
  ) {
    return;
  }
  const demoUser: StoredUser = {
    id: "demo-user",
    name: "Demo Farmer",
    email: DEMO_EMAIL,
    phone: "01700 000000",
    district: "Barishal",
    role: "Farmer",
    passwordHash: await hashPassword(DEMO_PASSWORD),
    createdAt: new Date().toISOString(),
  };
  saveStoredUsers([demoUser, ...users]);
}
