import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";

// ─── JSON File-Based User Store ──────────────────────────────────────────────
// Prototype-grade persistence. Replace with Prisma/MongoDB in production.
// ─────────────────────────────────────────────────────────────────────────────

const DB_PATH = path.join(process.cwd(), "data", "users.json");

export interface StoredUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  hashedPassword: string;
  role: "admin" | "user";
  createdAt: string;
}

// ── Seed defaults (created on first boot) ────────────────────────────────────

const SEED_USERS: Omit<StoredUser, "id" | "hashedPassword" | "createdAt">[] = [
  { firstName: "Admin", lastName: "Sidaz", email: "admin@sidaz.ai", role: "admin" },
  { firstName: "Test", lastName: "User", email: "test@sidaz.ai", role: "user" },
];
const SEED_PASSWORD = "Sidaz@2024";

// ── Ensure data dir exists ───────────────────────────────────────────────────

function ensureDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// ── Read / Write ─────────────────────────────────────────────────────────────

function readUsers(): StoredUser[] {
  ensureDir();
  if (!fs.existsSync(DB_PATH)) return [];
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]) {
  ensureDir();
  fs.writeFileSync(DB_PATH, JSON.stringify(users, null, 2), "utf-8");
}

// ── Seed on first boot ──────────────────────────────────────────────────────

export async function ensureSeeded(): Promise<void> {
  let users = readUsers();
  if (users.length > 0) return; // Already seeded

  const hashed = await bcrypt.hash(SEED_PASSWORD, 12);
  users = SEED_USERS.map((u, i) => ({
    ...u,
    id: `seed-${i + 1}`,
    hashedPassword: hashed,
    createdAt: new Date().toISOString(),
  }));
  writeUsers(users);
  console.log("[user-store] Seeded default users (admin@sidaz.ai / test@sidaz.ai)");
}

// ── Public API ───────────────────────────────────────────────────────────────

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  await ensureSeeded();
  const users = readUsers();
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function createUser(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}): Promise<StoredUser> {
  await ensureSeeded();
  const users = readUsers();

  // Check duplicate
  if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
    throw new Error("An account with this email already exists.");
  }

  const hashedPassword = await bcrypt.hash(data.password, 12);
  const newUser: StoredUser = {
    id: `user-${Date.now()}`,
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    hashedPassword,
    role: "user",
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  writeUsers(users);
  return newUser;
}

export async function updatePassword(userId: string, newPassword: string): Promise<void> {
  await ensureSeeded();
  const users = readUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index === -1) throw new Error("User not found.");

  users[index].hashedPassword = await bcrypt.hash(newPassword, 12);
  writeUsers(users);
}

export async function verifyPassword(user: StoredUser, password: string): Promise<boolean> {
  return bcrypt.compare(password, user.hashedPassword);
}
