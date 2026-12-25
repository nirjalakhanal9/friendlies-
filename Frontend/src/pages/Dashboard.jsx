import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/Client";
import { useAuth } from "../hooks/useAuth";

const formatDate = (value) => {
  if (!value) return "Recently joined";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently joined";
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

const getRoles = (project) =>
  Array.isArray(project.roles) ? project.roles : [];

const getSkills = (value) => Array.isArray(value) ? value : [];

function ProjectCard({ project, applications, onApply, applyingId }) {
  const roles = getRoles(project);
  const filled = roles.filter((role) => role.filledBy).length;
  const openRoles = roles.filter((role) => !role.filledBy);
  const appliedNames = applications
    .filter((item) => Number(item.project_id) === Number(project.id))
    .map((item) => item.role_name);

  return (
    <article className="overflow-hidden border border-[#e7e4dc] bg-white">
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#a45b4c]">
              {project.type || "Project"}
            </p>
            <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#262722]">
              {project.title}
            </h3>
          </div>
          <span className="border border-[#e7e4dc] px-3 py-1 text-xs text-[#686a62]">
            {openRoles.length} {openRoles.length === 1 ? "role" : "roles"} open
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#85867e]">
              Already covered
            </p>
            <p className="mt-2 text-sm leading-6 text-[#55574f]">
              {getSkills(project.has).length
                ? getSkills(project.has).join(", ")
                : "Not specified"}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#85867e]">
              Looking for
            </p>
            <p className="mt-2 text-sm leading-6 text-[#55574f]">
              {getSkills(project.needs).length
                ? getSkills(project.needs).join(", ")
                : openRoles.map((role) => role.name).join(", ") || "No details yet"}
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-[#efede7] pt-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#85867e]">
              Project roles
            </p>
            <p className="text-xs text-[#777970]">
              {filled} of {roles.length} filled
            </p>
          </div>

          {roles.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {roles.map((role) => {
                const alreadyApplied = appliedNames.includes(role.name);
                return (
                  <div
                    key={role.name}
                    className="flex flex-wrap items-center gap-2 border border-[#e9e6de] px-3 py-2 text-sm"
                  >
                    <span className="text-[#42443d]">{role.name}</span>
                    {role.filledBy ? (
                      <span className="text-xs text-[#777970]">Filled</span>
                    ) : alreadyApplied ? (
                      <span className="text-xs font-medium text-[#a45b4c]">Requested</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onApply(project.id, role.name)}
                        disabled={applyingId === `${project.id}:${role.name}`}
                        className="text-xs font-semibold text-[#a45b4c] underline decoration-[#d8b5ac] underline-offset-4 hover:text-[#813f34] disabled:opacity-50"
                      >
                        {applyingId === `${project.id}:${role.name}` ? "Sending…" : "Request role"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mt-2 text-sm text-[#777970]">No roles have been added yet.</p>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [applyingId, setApplyingId] = useState("");

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api("/projects");
      setProjects(Array.isArray(data.projects) ? data.projects : []);
      setApplications(Array.isArray(data.applications) ? data.applications : []);
    } catch (err) {
      setError(err.message || "We couldn't load projects right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const openRoleCount = useMemo(
    () => projects.reduce(
      (total, project) => total + getRoles(project).filter((role) => !role.filledBy).length,
      0
    ),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return projects.filter((project) => {
      const hasOpenRoles = getRoles(project).some((role) => !role.filledBy);
      const hasMyApplication = applications.some(
        (item) => Number(item.project_id) === Number(project.id)
      );
      const matchesFilter =
        filter === "all" ||
        (filter === "open" && hasOpenRoles) ||
        (filter === "mine" && hasMyApplication);
      const searchable = [
        project.title,
        project.type,
        ...getSkills(project.has),
        ...getSkills(project.needs),
        ...getRoles(project).map((role) => role.name),
      ].join(" ").toLowerCase();
      return matchesFilter && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [projects, applications, filter, query]);

  async function handleApply(projectId, roleName) {
    const key = `${projectId}:${roleName}`;
    setApplyingId(key);
    setNotice("");
    try {
      await api(`/projects/${projectId}/apply`, {
        method: "POST",
        body: JSON.stringify({ roleName }),
      });
      setNotice(`Your request for "${roleName}" has been sent.`);
      await loadProjects();
    } catch (err) {
      setNotice(err.message || "We couldn't send your request.");
    } finally {
      setApplyingId("");
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const displayName = user?.name || user?.username || "Student";
  const createdAt = user?.created_at || user?.createdAt;

  return (
    <main className="min-h-screen bg-[#f8f7f4] text-[#292a26]">
      <header className="border-b border-[#e5e2da] bg-[#f8f7f4]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link to="/" className="text-xl font-semibold tracking-tight text-[#292a26]">
            friendlies<span className="text-[#a45b4c]">.</span>
          </Link>

          <nav className="flex items-center gap-4 sm:gap-6">
            <span className="hidden text-sm text-[#777970] sm:inline">
              Signed in as <span className="font-medium text-[#42443d]">{displayName}</span>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm font-medium text-[#686a62] transition hover:text-[#a45b4c]"
            >
              Log out
            </button>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
        <section className="grid gap-8 border-b border-[#e5e2da] pb-9 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a45b4c]">
              Your workspace
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#292a26] sm:text-4xl">
              Good to see you, {displayName.split(" ")[0]}.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#71736b] sm:text-base">
              Explore projects, find a role that suits you and meet people who want to make something together.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user?.role === "admin" && (
              <Link
                to="/projects/new"
                className="inline-flex min-h-11 items-center justify-center bg-[#a45b4c] px-5 text-sm font-semibold text-white transition hover:bg-[#87483c]"
              >
                Post a project <span className="ml-2 text-lg leading-none">+</span>
              </Link>
            )}
            <div className="border border-[#e5e2da] bg-white px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#85867e]">Your account</p>
              <p className="mt-1 text-sm font-medium capitalize text-[#42443d]">{user?.role || "student"}</p>
            </div>
          </div>
        </section>

        <section className="grid gap-px border border-[#e5e2da] bg-[#e5e2da] sm:grid-cols-3">
          <div className="bg-white px-5 py-5">
            <p className="text-xs text-[#85867e]">Projects to explore</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{projects.length}</p>
          </div>
          <div className="bg-white px-5 py-5">
            <p className="text-xs text-[#85867e]">Open roles</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{openRoleCount}</p>
          </div>
          <div className="bg-white px-5 py-5">
            <p className="text-xs text-[#85867e]">Your requests</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{applications.length}</p>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex flex-col justify-between gap-5 border-b border-[#e5e2da] pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#a45b4c]">
                The community board
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">Projects looking for people</h2>
              <p className="mt-2 text-sm text-[#777970]">
                Find an idea you would like to be part of.
              </p>
            </div>

            <label className="block w-full sm:max-w-xs">
              <span className="sr-only">Search projects</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search projects or skills"
                className="h-11 w-full border border-[#dedbd3] bg-white px-4 text-sm text-[#292a26] outline-none transition placeholder:text-[#999a93] focus:border-[#a45b4c]"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2 py-5">
            {[
              ["all", "All projects"],
              ["open", "Open roles"],
              ["mine", "My requests"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`px-4 py-2 text-sm transition ${
                  filter === value
                    ? "bg-[#292a26] text-white"
                    : "border border-[#e5e2da] bg-white text-[#686a62] hover:border-[#aaa79e]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {notice && (
            <p role="status" className="mb-5 border-l-2 border-[#a45b4c] bg-[#f1ebe6] px-4 py-3 text-sm text-[#65443d]">
              {notice}
            </p>
          )}

          {loading ? (
            <div className="border border-[#e5e2da] bg-white px-5 py-12 text-center text-sm text-[#777970]">
              Loading projects…
            </div>
          ) : error ? (
            <div className="border border-[#e5e2da] bg-white px-5 py-10 text-center">
              <p className="text-sm text-[#8a4439]">{error}</p>
              <button
                type="button"
                onClick={loadProjects}
                className="mt-4 text-sm font-semibold text-[#a45b4c] underline underline-offset-4"
              >
                Try again
              </button>
            </div>
          ) : filteredProjects.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  applications={applications}
                  onApply={handleApply}
                  applyingId={applyingId}
                />
              ))}
            </div>
          ) : (
            <div className="border border-[#e5e2da] bg-white px-5 py-12 text-center">
              <h3 className="font-semibold text-[#292a26]">Nothing to show here yet</h3>
              <p className="mt-2 text-sm text-[#777970]">
                Try another search or switch to a different project filter.
              </p>
            </div>
          )}
        </section>

        <footer className="mt-12 flex flex-col gap-2 border-t border-[#e5e2da] pt-5 text-xs text-[#85867e] sm:flex-row sm:items-center sm:justify-between">
          <span>Friendlies · A place to make things together</span>
          <span>Member since {formatDate(createdAt)}</span>
        </footer>
      </div>
    </main>
  );
}
