import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/Client";

const projectTypes = ["Music", "Film", "Design", "Writing", "Development", "Photography", "Art", "Other"];

const inputClass = "mt-2 w-full rounded-xl border border-[#dfe3eb] bg-white px-4 py-3 text-sm text-[#263451] outline-none transition placeholder:text-[#a2a8b5] focus:border-[#8294cb] focus:ring-4 focus:ring-[#5268bd]/10";
const labelClass = "text-sm font-semibold text-[#303b57]";

export default function PostProject() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    type: "",
    description: "",
    has: "",
    needs: "",
    roles: [{ name: "", requirements: "" }],
    creditAgreement: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const roles = form.roles
      .map((role) => ({
        name: role.name.trim(),
        requirements: role.requirements.trim(),
        filledBy: null,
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

    try {
      setLoading(true);
      await api("/projects", {
        method: "POST",
        body: JSON.stringify(project),
      });

      navigate("/dashboard", {
        state: { message: "Project created successfully!" },
      });
    } catch (err) {
      setError(err.message || "Unable to create project.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-sm">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="mb-6 text-sm text-rose-600 hover:underline"
        >
          ← Back to Dashboard
        </button>

        <h1 className="mb-2 text-2xl font-bold text-slate-800">
          Post a New Project
        </h1>

        <p className="mb-7 text-sm text-slate-500">
          Share your project and find people to collaborate with.
        </p>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Project Title
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter project title"
              className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-rose-500"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Project Type
            </label>
            <input
              name="type"
              value={form.type}
              onChange={handleChange}
              placeholder="e.g. Song, Short Film, Comic"
              className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-rose-500"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              What do you already have?
            </label>
            <input
              name="has"
              value={form.has}
              onChange={handleChange}
              placeholder="e.g. Story, Camera, Script"
              className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-rose-500"
            />
            <p className="mt-1 text-xs text-slate-400">
              Separate multiple items with commas.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              What do you need?
            </label>
            <input
              name="needs"
              value={form.needs}
              onChange={handleChange}
              placeholder="e.g. Editor, Singer, Designer"
              className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Required Roles
            </label>
            <input
              name="roles"
              value={form.roles}
              onChange={handleChange}
              placeholder="e.g. Producer, Singer, Editor"
              className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-rose-500"
              required
            />
            <p className="mt-1 text-xs text-slate-400">
              Separate each role with a comma.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-rose-500 py-3 font-semibold text-white transition hover:bg-rose-600 disabled:opacity-50"
          >
            {loading ? "Creating Project..." : "Create Project"}
          </button>
        </form>
      </div>
    </div>
  );
}
