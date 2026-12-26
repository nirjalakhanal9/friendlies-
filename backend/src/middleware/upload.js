import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import multer from "multer";
import { AppError } from "../utils/AppError.js";
import { UPLOAD_ROOT } from "../config/paths.js";

const IMAGE_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

function createImageUploader(folder, maxSize) {
  const directory = path.join(UPLOAD_ROOT, folder);
  fs.mkdirSync(directory, { recursive: true });

  return multer({
    storage: multer.diskStorage({
      destination: directory,
      filename: (_req, file, cb) =>
        cb(null, `${crypto.randomUUID()}${IMAGE_TYPES[file.mimetype]}`),
    }),
    limits: { fileSize: maxSize, files: 1 },
    fileFilter: (_req, file, cb) => {
      if (!IMAGE_TYPES[file.mimetype]) {
        return cb(new AppError("Only JPG, PNG and WebP images are allowed", 400));
      }
      cb(null, true);
    },
  });
}

const avatarUploader = createImageUploader("avatars", 3 * 1024 * 1024);
const projectUploader = createImageUploader("projects", 5 * 1024 * 1024);

export const uploadAvatar = avatarUploader.single("avatar");
export const uploadProjectImage = projectUploader.single("image");
