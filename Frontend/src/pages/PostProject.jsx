import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams, useParams } from "react-router-dom";
import { api } from "../api/Client";
import { useAuth } from "../hooks/useAuth.js";

const projectTypes = ["Music", "Film", "Design", "Writing", "Development", "Photography", "Art", "Other"];
const inputClass = "mt-2 w-full rounded-xl border border-[#dfe3eb] bg-white px-4 py-3 text-sm text-[#263451] outline-none transition placeholder:text-[#a2a8b5] focus:border-[#8294cb] focus:ring-4 focus:ring-[#5268bd]/10";
const labelClass = "text-sm font-semibold text-[#303b57]";
const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:8000/api").replace(/\/api\/?$/, "");

function imageSource(path) {
  if (!path) return "";
  return path.startsWith("http") ? path : `${API_ORIGIN}${path}`;
}

export default function PostProject() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const returnPath = user?.role === "admin" ? "/admin/dashboard" : "/dashboard";
  const [searchParams] = useSearchParams();
  const { id: routeEditId } = useParams();
  const editId = searchParams.get("edit") || routeEditId;
  const [form, setForm] = useState({
    title: "", type: "", description: "", has: "", needs: "",
    roles: [{ name: "", requirements: "" }], creditAgreement: false,
  });
  const [imageFile, setImageFile] = useState(null);
  const [savedImage, setSavedImage] = useState("");
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingProject, setLoadingProject] = useState(Boolean(editId));

  useEffect(() => {
    if (!editId) return;
    api(`/projects/${editId}`)
      .then(({ project }) => {
        setForm({
          title: project.title || "",
          type: project.type || "",
          description: project.description || "",
          has: (project.has || []).join(", "),
          needs: (project.needs || []).join(", "),
          roles: (project.roles || []).map(({ name, requirements, filledBy }) => ({
            name, requirements: requirements || "", filledBy: filledBy ?? null,
          })),
          creditAgreement: Boolean(project.credit_agreement),
        });
        setSavedImage(project.image_url || "");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingProject(false));
  }, [editId]);

  useEffect(() => {
    if (!imageFile) {
      setPreview("");
      return undefined;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  }

  function updateRole(index, field, value) {
    setForm((current) => ({
      ...current,
      roles: current.roles.map((role, roleIndex) =>
        roleIndex === index ? { ...role, [field]: value } : role
      ),
    }));
  }

  function addRole() {
    setForm((current) => ({ ...current, roles: [...current.roles, { name: "", requirements: "" }] }));
  }

  function removeRole(index) {
    setForm((current) => ({
      ...current,
      roles: current.roles.filter((_, roleIndex) => roleIndex !== index),
    }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setError("Choose a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Project images must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    setError("");
    setImageFile(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const roles = form.roles
      .map((role) => ({
        name: role.name.trim(),
        requirements: role.requirements.trim(),
        filledBy: role.filledBy ?? null,
      }))
      .filter((role) => role.name);

    const project = {
      title: form.title.trim(),
      type: form.type.trim(),
      description: form.description.trim(),
      has: form.has.split(",").map((item) => item.trim()).filter(Boolean),
      needs: form.needs.split(",").map((item) => item.trim()).filter(Boolean),
      roles,
      creditAgreement: form.creditAgreement,
    };

    if (!project.title || !project.type || !project.description) {
      setError("Please complete the project title, type and description.");
      return;
    }
    if (!roles.length) {
      setError("Add at least one role you need help with.");
      return;
    }
    if (!project.creditAgreement) {
      setError("Please confirm the credit agreement before publishing.");
      return;
    }

    const payload = new FormData();
    payload.append("project", JSON.stringify(project));
    if (imageFile) payload.append("image", imageFile);

    try {
      setLoading(true);
      await api(editId ? `/projects/${editId}` : "/projects", {
        method: editId ? "PUT" : "POST",
        body: payload,
      });
      navigate(returnPath, {
        state: { message: editId ? "Your project has been updated." : "Your project has been published." },
      });
    } catch (err) {
      setError(err.message || "We could not publish your project. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const shownImage = preview || imageSource(savedImage);

  return (
    <main className="min-h-screen bg-[#f5f6f9] px-4 py-8 text-[#202943] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <Link to={returnPath} className="inline-flex items-center text-sm font-semibold text-[#5268a8] transition hover:text-[#26365f]">
          Back to dashboard
        </Link>

        <section className="mt-6 overflow-hidden rounded-[22px] border border-[#e6e8ee] bg-white shadow-[0_12px_34px_rgba(31,45,83,0.06)]">
          <div className="bg-[#202e55] px-6 py-8 text-white sm:px-9 sm:py-9">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f0b875]">Start something together</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">{editId ? "Edit your project" : "Post a project"}</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#c4cce0]">
              Tell the community what you are making, what you can bring and which collaborators would help you move forward.
            </p>
          </div>

          {loadingProject ? (
            <div className="p-10 text-center text-sm text-[#8790a2]">Loading project details…</div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8 px-6 py-7 sm:px-9 sm:py-9">
              {error && <div role="alert" className="rounded-xl border border-[#f0d7d2] bg-[#fff5f2] px-4 py-3 text-sm text-[#a24d42]">{error}</div>}

              <section>
                <div className="mb-4">
                  <h2 className="text-base font-bold text-[#263451]">Project details</h2>
                  <p className="mt-1 text-xs leading-5 text-[#8790a2]">Give your idea a clear identity so the right people can find it.</p>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className={labelClass}>
                    Project title
                    <input name="title" value={form.title} onChange={updateField} className={inputClass} placeholder="For example, Midnight Bus" maxLength={150} required />
                  </label>
                  <label className={labelClass}>
                    Project type
                    <select name="type" value={form.type} onChange={updateField} className={inputClass} required>
                      <option value="">Choose a category</option>
                      {projectTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </label>
                </div>

                <label className={`${labelClass} mt-5 block`}>
                  Project cover image <span className="font-normal text-[#9299a8]">(optional)</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-[#edf0fa] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#4359a7]`} />
                  <span className="mt-1 block text-xs font-normal text-[#9299a8]">JPG, PNG or WebP · Maximum 5 MB. Leave unchanged to keep the current image.</span>
                </label>
                {shownImage && (
                  <div className="mt-4 overflow-hidden rounded-xl border border-[#e5e8ef] bg-[#f8f9fb]">
                    <img src={shownImage} alt="Project cover preview" className="max-h-72 w-full object-cover" />
                    <div className="px-3 py-2 text-xs text-[#7c8495]">{preview ? "New cover image preview" : "Current project cover image"}</div>
                  </div>
                )}

                <label className={`${labelClass} mt-5 block`}>
                  Project description
                  <textarea name="description" value={form.description} onChange={updateField} className={`${inputClass} min-h-32 resize-y`} placeholder="Explain the idea, its goals and what you hope to create together." maxLength={3000} required />
                  <span className="mt-1 block text-right text-[11px] font-normal text-[#9299a8]">{form.description.length}/3000</span>
                </label>
              </section>

              <div className="h-px bg-[#edf0f4]" />

              <section>
                <h2 className="text-base font-bold text-[#263451]">Your contribution</h2>
                <p className="mt-1 text-xs leading-5 text-[#8790a2]">List the skills, resources or work you already have for this project.</p>
                <label className={`${labelClass} mt-4 block`}>
                  What do you already have?
                  <input name="has" value={form.has} onChange={updateField} className={inputClass} placeholder="Lyrics, camera, script, concept" />
                  <span className="mt-1 block text-xs font-normal text-[#9299a8]">Separate each item with a comma.</span>
                </label>
              </section>

              <div className="h-px bg-[#edf0f4]" />

              <section>
                <h2 className="text-base font-bold text-[#263451]">People you are looking for</h2>
                <p className="mt-1 text-xs leading-5 text-[#8790a2]">Add each open role and explain what the collaborator should bring.</p>
                <label className={`${labelClass} mt-4 block`}>
                  Skills or support needed
                  <input name="needs" value={form.needs} onChange={updateField} className={inputClass} placeholder="Music production, editing, illustration" />
                  <span className="mt-1 block text-xs font-normal text-[#9299a8]">Separate skills with commas.</span>
                </label>

                <div className="mt-5 space-y-3">
                  {form.roles.map((role, index) => (
                    <div key={index} className="rounded-xl border border-[#e5e8ef] bg-[#fafbfc] p-4">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#68748f]">Open role {index + 1}</p>
                        {form.roles.length > 1 && <button type="button" onClick={() => removeRole(index)} className="text-xs font-semibold text-[#a45b4c] hover:underline">Remove</button>}
                      </div>
                      <label className={`${labelClass} block`}>
                        Role name
                        <input value={role.name} onChange={(event) => updateRole(index, "name", event.target.value)} className={inputClass} placeholder="For example, Video editor" maxLength={100} required />
                      </label>
                      <label className={`${labelClass} mt-4 block`}>
                        Role requirements
                        <textarea value={role.requirements} onChange={(event) => updateRole(index, "requirements", event.target.value)} className={`${inputClass} min-h-20 resize-y`} placeholder="Describe the skills, experience or tasks involved." maxLength={1000} />
                      </label>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addRole} className="mt-3 rounded-lg border border-[#cfd6e7] px-4 py-2.5 text-xs font-bold text-[#4359a7] transition hover:bg-[#f3f5fb]">Add another role</button>
              </section>

              <div className="h-px bg-[#edf0f4]" />

              <section className="rounded-xl border border-[#e8e3d8] bg-[#fffaf1] p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" name="creditAgreement" checked={form.creditAgreement} onChange={updateField} className="mt-1 h-4 w-4 accent-[#5268bd]" />
                  <span>
                    <span className="block text-sm font-semibold text-[#514632]">Credit everyone who contributes</span>
                    <span className="mt-1 block text-xs leading-5 text-[#84775e]">I agree to credit every collaborator who contributes to this project.</span>
                  </span>
                </label>
              </section>

              <div className="flex flex-col-reverse gap-3 border-t border-[#edf0f4] pt-6 sm:flex-row sm:justify-end">
                <Link to={returnPath} className="inline-flex h-12 items-center justify-center rounded-xl border border-[#e0e4ec] px-6 text-sm font-semibold text-[#687187] transition hover:bg-[#f8f9fc]">Cancel</Link>
                <button type="submit" disabled={loading} className="inline-flex h-12 items-center justify-center rounded-xl bg-[#26365f] px-7 text-sm font-bold text-white shadow-sm transition hover:bg-[#344878] disabled:cursor-not-allowed disabled:opacity-60">
                  {loading ? "Saving project..." : editId ? "Save changes" : "Publish project"}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
