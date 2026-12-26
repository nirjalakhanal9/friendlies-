import fs from "node:fs/promises";
import path from "node:path";
import { AppError } from "../utils/AppError.js";
const ascii = (b, s, e) => b.toString("ascii", s, e);
const signatures = {
  ".jpg": b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  ".png": b => b[0] === 0x89 && ascii(b, 1, 4) === "PNG",
  ".webp": b => ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 12) === "WEBP",
};
export async function checkFileSignature(req, _res, next) {
  if (!req.file) return next();
  const ext = path.extname(req.file.filename).toLowerCase();
  const buffer = Buffer.alloc(12);
  const handle = await fs.open(req.file.path, "r");
  try { await handle.read(buffer, 0, buffer.length, 0); } finally { await handle.close(); }
  if (!signatures[ext]?.(buffer)) {
    await fs.unlink(req.file.path);
    throw new AppError("Image content does not match its file type", 400);
  }
  next();
}
