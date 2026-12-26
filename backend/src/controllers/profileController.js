import { AppError } from "../utils/AppError.js";
import { setAvatar } from "../models/userModel.js";
import { removeUpload } from "../utils/files.js";
export async function updateAvatar(req, res) {
  if (!req.file) throw new AppError("Choose a profile picture to upload", 400);
  const newUrl = `/uploads/avatars/${req.file.filename}`;
  const oldPath = req.user.avatar_url?.replace(/^\/uploads\//, "");
  try {
    const user = await setAvatar(req.user.id, newUrl);
    if (oldPath) await removeUpload(oldPath);
    res.json({ message: "Profile picture updated", user });
  } catch (error) {
    await removeUpload(`avatars/${req.file.filename}`);
    throw error;
  }
}
export async function deleteAvatar(req, res) {
  const oldPath = req.user.avatar_url?.replace(/^\/uploads\//, "");
  const user = await setAvatar(req.user.id, null);
  if (oldPath) await removeUpload(oldPath);
  res.json({ message: "Profile picture removed", user });
}
