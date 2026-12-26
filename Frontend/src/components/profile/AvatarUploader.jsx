import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { removeAvatar, uploadAvatar } from "../../api/profile.js";

const MAX_SIZE = 3 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const apiOrigin = (import.meta.env.VITE_API_URL || "http://localhost:8000/api").replace(/\/api\/?$/, "");

export default function AvatarUploader() {
  const { user, setUser } = useAuth();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const canRemove = user?.role === "admin";

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function chooseFile(event) {
    const selected = event.target.files?.[0];
    setError("");
    setNotice("");
    if (!selected) return;
    if (!TYPES.includes(selected.type)) return setError("Choose a JPG, PNG or WebP image.");
    if (selected.size > MAX_SIZE) return setError("The image must be smaller than 3 MB.");
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  async function saveAvatar() {
    if (!file) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const body = new FormData();
      body.append("avatar", file);
      const result = await uploadAvatar(body);
      setUser(result.user);
      setFile(null); setPreview("");
      setNotice("Profile picture updated.");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function clearAvatar() {
    setBusy(true); setError(""); setNotice("");
    try {
      const result = await removeAvatar();
      setUser(result.user);
      setNotice("Profile picture removed.");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  const image = preview || (user?.avatar_url ? `${apiOrigin}${user.avatar_url}` : "");
  return <section className="rounded-2xl border border-[#e6e8ee] bg-white p-6">
    <h2 className="text-lg font-semibold text-[#263451]">Profile picture</h2>
    <p className="mt-1 text-sm text-[#7d8493]">JPG, PNG or WebP · Maximum 3 MB</p>
    <div className="mt-5 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
      {image ? <img src={image} alt="Profile" className="h-24 w-24 rounded-full border border-[#e5e8ef] object-cover" /> : <div className="grid h-24 w-24 place-items-center rounded-full bg-[#eef0f5] text-2xl font-semibold text-[#65708a]">{user?.name?.slice(0,1)?.toUpperCase()}</div>}
      <div className="w-full">
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} className="block w-full text-sm text-[#687187] file:mr-3 file:rounded-lg file:border-0 file:bg-[#26365f] file:px-4 file:py-2.5 file:font-semibold file:text-white" />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={saveAvatar} disabled={!file || busy} className="rounded-lg bg-[#26365f] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving..." : "Save picture"}</button>
          {canRemove && user?.avatar_url && <button type="button" onClick={clearAvatar} disabled={busy} className="rounded-lg border border-[#e3e5eb] px-4 py-2.5 text-sm font-semibold text-[#697185] disabled:opacity-50">Remove picture</button>}
        </div>
      </div>
    </div>
    {error && <p role="alert" className="mt-4 text-sm text-[#a24d42]">{error}</p>}
    {notice && <p role="status" className="mt-4 text-sm text-[#477253]">{notice}</p>}
  </section>;
}
