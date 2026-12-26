import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_ROOT } from "../config/paths.js";
export async function removeUpload(relativePath) {
  if (!relativePath) return;
  const target = path.resolve(UPLOAD_ROOT, relativePath);
  if (!target.startsWith(`${UPLOAD_ROOT}${path.sep}`)) return;
  await fs.unlink(target).catch(error => { if (error.code !== "ENOENT") throw error; });
}
