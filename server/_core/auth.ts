import crypto from "crypto";
import * as db from "../db";

/**
 * Hash password using SHA-256 (for demo purposes)
 * In production, use bcrypt: import bcrypt from 'bcrypt'
 */
export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

/**
 * Verify password
 */
export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

/**
 * Generate a random token
 */
export function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

/**
 * Create or get user by email and password
 */
export async function authenticateUser(email: string, password: string) {
  const user = await db.getUserByEmail(email);

  if (!user) {
    throw new Error("User not found");
  }

  if (!user.passwordHash) {
    throw new Error("User does not have password authentication enabled");
  }

  if (!verifyPassword(password, user.passwordHash)) {
    throw new Error("Invalid password");
  }

  return user;
}

/**
 * Register a new user with email and password
 */
export async function registerUser(
  email: string,
  password: string,
  name: string,
  role: "user" | "vendor" = "user"
) {
  // Check if user already exists
  const existingUser = await db.getUserByEmail(email);
  if (existingUser) {
    throw new Error("User with this email already exists");
  }

  // Create new user
  const passwordHash = hashPassword(password);
  const user = await db.createUser({
    email,
    name,
    passwordHash,
    role,
    emailVerified: false,
    lastSignedIn: new Date(),
  } as any);

  return user;
}

/**
 * Create admin user if it doesn't exist
 */
export async function ensureAdminUser() {
  const adminEmail = "admin@commerce-streaming.com";
  const existingAdmin = await db.getUserByEmail(adminEmail);

  if (existingAdmin) {
    return existingAdmin;
  }

  const tempPassword = generateToken().slice(0, 16);
  const admin = await db.createUser({
    email: adminEmail,
    name: "Admin",
    passwordHash: hashPassword(tempPassword),
    role: "admin",
    emailVerified: true,
    lastSignedIn: new Date(),
  } as any);

  console.log("\n========================================");
  console.log("ADMIN ACCOUNT CREATED");
  console.log("========================================");
  console.log(`Email: ${adminEmail}`);
  console.log(`Temporary Password: ${tempPassword}`);
  console.log("========================================\n");

  return { admin, tempPassword };
}
