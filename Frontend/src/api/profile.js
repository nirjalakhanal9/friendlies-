import { api } from "./Client.js";
export function uploadAvatar(formData) {
  return api("/profile/avatar", { method: "PUT", body: formData });
}
export function removeAvatar() {
  return api("/profile/avatar", { method: "DELETE" });
}
