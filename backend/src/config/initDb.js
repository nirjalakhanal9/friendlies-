import bcrypt from "bcryptjs";
import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable, ensureAdminAccount } from "../models/userModel.js";
import { createProjectTables } from "../models/projectModel.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createProjectTables();
  const email = process.env.ADMIN_EMAIL || "admin@gmail.com";
  const password = process.env.ADMIN_PASSWORD || "admin123";
  const passwordHash = await bcrypt.hash(password, 10);
  await ensureAdminAccount(email, passwordHash);
  console.log(`Friendlies admin account ready: ${email}`);
}
