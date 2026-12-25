import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/Client";
import { useAuth } from "../hooks/useAuth";

const formatDate = (value) => {
  if (!value) return "Recently joined";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently joined";
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(date);
};

const getRoles = (project) => Array.isArray(project.roles) ? project.roles : [];
const getSkills = (value) => Array.isArray(value) ? value : [];
const initials = (name = "Student") => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

function ProjectCard({ project, applications, onApply, onDelete, onReport, applyingId, index, isOwner }) {
  const roles = getRoles(project);
  const filled = roles.filter((role) => role.filledBy).length;
  const openRoles = roles.filter((role) => !role.filledBy);
  const progress = roles.length ? Math.round((filled / roles.length) * 100) : 0;
  const appliedNames = applications
    .filter((item) => Number(item.project_id) === Number(project.id))
    .map((item) => item.role_name);
  const covered = getSkills(project.has);
  const needed = getSkills(project.needs);
  const palette = [
    { tag: "bg-[#e8edff] text-[#334a9b]", bar: "bg-[#5268bd]", dot: "bg-[#5268bd]" },
    { tag: "bg-[#fce9e3] text-[#9a4e3b]", bar: "bg-[#d77b60]", dot: "bg-[#d77b60]" },
    { tag: "bg-[#e4f1e9] text-[#356d50]", bar: "bg-[#57966e]", dot: "bg-[#57966e]" },
    { tag: "bg-[#f2eafd] text-[#704a9b]", bar: "bg-[#9871c4]", dot: "bg-[#9871c4]" },
  ][index % 4];

  return (
    <article className="group flex h-full flex-col rounded-[18px] border border-[#e6e4df] bg-white p-5 shadow-[0_2px_10px_rgba(26,35,58,0.035)] transition duration-200 hover:-translate-y-0.5 hover:border-[#cbd3ed] hover:shadow-[0_12px_30px_rgba(26,35,58,0.08)] sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide ${palette.tag}`}>
          {project.type || "Creative project"}
        </span>
        <span className="rounded-full bg-[#f4f5f7] px-3 py-1 text-[11px] font-medium text-[#586174]">
          {openRoles.length ? `${openRoles.length} ${openRoles.length === 1 ? "role" : "roles"} open` : "Team complete"}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">{isOwner && <><Link to={`/projects/new?edit=${project.id}`} className="rounded-lg border border-[#dfe3eb] px-3 py-1.5 text-[11px] font-semibold text-[#4359a7] hover:bg-[#f6f7fa]">Edit project</Link><button type="button" onClick={()=>onDelete(project.id,project.title)} className="rounded-lg border border-[#f0d7d2] px-3 py-1.5 text-[11px] font-semibold text-[#a45b4c] hover:bg-[#fff5f2]">Delete</button></> }<button type="button" onClick={()=>onReport(project.id,project.title)} className="rounded-lg border border-[#e8e8e3] px-3 py-1.5 text-[11px] font-semibold text-[#85877f] hover:bg-[#f7f7f4]">Report</button></div>
      <div className="mt-4">
        <h3 className="text-[19px] font-semibold leading-snug tracking-[-0.025em] text-[#19233d]">{project.title}</h3>
        <p className="mt-2 line-clamp-2 min-h-[42px] text-[13px] leading-[1.65] text-[#72798a]">
          {project.description || "A student idea looking for the right people to bring it to life."}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#f6f7fa] p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8b91a0]">Bringing</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {covered.length ? covered.slice(0, 3).map((skill) => (
              <span key={skill} className="rounded-md bg-white px-2 py-1 text-[11px] font-medium text-[#566078]">{skill}</span>
            )) : <span className="text-xs text-[#9298a5]">Not listed</span>}
            {covered.length > 3 && <span className="px-1 py-1 text-[11px] text-[#7c8495]">+{covered.length - 3}</span>}
          </div>
        </div>
        <div className="rounded-xl bg-[#fff8ed] p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#aa8751]">Looking for</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(needed.length ? needed : openRoles.map((role) => role.name)).slice(0, 3).map((skill) => (
              <span key={skill} className="rounded-md bg-white px-2 py-1 text-[11px] font-medium text-[#806a48]">{skill}</span>
            ))}
            {!needed.length && !openRoles.length && <span className="text-xs text-[#a08e72]">All set</span>}
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-[#eef0f3] pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[#4f586d]">Team progress</span>
          <span className="text-xs font-semibold tabular-nums text-[#263451]">{progress}% <span className="font-normal text-[#8b91a0]">· {filled}/{roles.length} roles</span></span>
        </div>
        <div className="mt-2 h-[6px] overflow-hidden rounded-full bg-[#edf0f5]">
          <div className={`h-full rounded-full transition-all ${palette.bar}`} style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {roles.length ? roles.map((role) => {
          const alreadyApplied = appliedNames.includes(role.name);
          return (
            <div key={role.name} className="flex min-h-9 items-center gap-2 rounded-lg border border-[#e8eaf0] bg-white px-3 py-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${role.filledBy ? "bg-[#5a9b72]" : palette.dot}`} />
              <span className="text-xs font-medium text-[#4e5669]">{role.name}</span>
              {role.filledBy ? (
                <span className="text-[10px] font-semibold text-[#548364]">Filled</span>
              ) : alreadyApplied ? (
                <span className="text-[10px] font-semibold text-[#a35b47]">Requested</span>
              ) : (
                <button type="button" onClick={() => onApply(project.id, role.name)} disabled={applyingId === `${project.id}:${role.name}`} className="text-[10px] font-bold text-[#4359a7] underline decoration-[#b7c1e8] underline-offset-2 transition hover:text-[#263c8c] disabled:opacity-50">
                  {applyingId === `${project.id}:${role.name}` ? "Sending…" : "Ask to join"}
                </button>
              )}
            </div>
          );
        }) : <span className="text-xs text-[#9298a5]">Roles have not been added yet.</span>}
      </div>
    </article>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout, setUser } = useAuth();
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

  useEffect(() => { loadProjects(); }, [loadProjects]);

  const openRoleCount = useMemo(() => projects.reduce(
    (total, project) => total + getRoles(project).filter((role) => !role.filledBy).length, 0
  ), [projects]);

  const filteredProjects = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return projects.filter((project) => {
      const hasOpenRoles = getRoles(project).some((role) => !role.filledBy);
      const hasMyApplication = applications.some((item) => Number(item.project_id) === Number(project.id));
      const matchesFilter = filter === "all" || (filter === "open" && hasOpenRoles) || (filter === "mine" && hasMyApplication);
      const searchable = [project.title, project.type, project.description, ...getSkills(project.has), ...getSkills(project.needs), ...getRoles(project).map((role) => role.name)].join(" ").toLowerCase();
      return matchesFilter && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [projects, applications, filter, query]);

  async function handleApply(projectId, roleName) {
    const key = `${projectId}:${roleName}`;
    setApplyingId(key);
    setNotice("");
    try {
      await api(`/projects/${projectId}/apply`, { method: "POST", body: JSON.stringify({ roleName }) });
      setNotice(`Your request for “${roleName}” has been sent.`);
      await loadProjects();
    } catch (err) {
      setNotice(err.message || "We couldn't send your request.");
    } finally {
      setApplyingId("");
    }
  }

  async function handleReportProject(projectId, title) {
    const reason = window.prompt(`Why are you reporting “${title}”? (e.g. Spam, inappropriate content, misleading listing)`);
    if (!reason?.trim()) return;
    const details = window.prompt("Add details for the moderation team (optional).") || "";
    try { await api(`/projects/${projectId}/report`, { method: "POST", body: JSON.stringify({ reason: reason.trim(), details }) }); setNotice("Thanks. Your report has been sent to the moderation team."); }
    catch (err) { setNotice(err.message || "Unable to submit your report."); }
  }

  async function handleDeleteProject(projectId, title) {
    if (!window.confirm(`Delete “${title}”? This cannot be undone.`)) return;
    try { await api(`/projects/${projectId}`, { method: "DELETE" }); await loadProjects(); }
    catch (err) { setNotice(err.message || "Unable to delete this project."); }
  }

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const displayName = user?.name || user?.username || "Student";
  const firstName = displayName.trim().split(/\s+/)[0];
  const createdAt = user?.created_at || user?.createdAt;

  return (
    <main className="min-h-screen bg-[#f5f6f9] text-[#202943]">
      <header className="sticky top-0 z-20 border-b border-[#e6e8ee] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#24345f] text-sm font-black tracking-tight text-white">f.</span>
            <span className="text-[19px] font-bold tracking-[-0.045em] text-[#202943]">friendlies<span className="text-[#e28a68]">.</span></span>
          </Link>
          <nav className="flex items-center gap-3 sm:gap-6">
            <span className="hidden border-b-2 border-[#5268bd] px-1 py-2 text-sm font-semibold text-[#26365f] sm:inline">Discover</span>
            <span className="hidden text-sm text-[#8990a0] md:inline">A place to make things together</span>
            <div className="hidden h-7 w-px bg-[#e8eaf0] sm:block" />
            <label className="group flex cursor-pointer items-center gap-2.5" title="Change profile picture">
              {user?.avatar_url ? <img src={`${(import.meta.env.VITE_API_URL || "http://localhost:8000/api").replace(/\/api\/?$/, "")}${user.avatar_url}`} alt="Profile" className="h-8 w-8 rounded-full object-cover"/> : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8edff] text-[11px] font-bold text-[#3c519e]">{initials(displayName)}</span>}
              <span className="hidden max-w-[130px] truncate text-sm font-medium text-[#4e566b] sm:inline">{displayName}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={async(event)=>{const file=event.target.files?.[0];if(!file)return;if(file.size>3*1024*1024){setNotice("Choose an image smaller than 3 MB.");return;}const reader=new FileReader();reader.onload=async()=>{try{const data=await api("/auth/profile",{method:"PATCH",body:JSON.stringify({avatarDataUrl:String(reader.result)})});setUser(data.user);setNotice("Profile picture updated.");}catch(error){setNotice(error.message);}};reader.readAsDataURL(file);}}/>
            </label>
            <button type="button" onClick={handleLogout} className="rounded-lg border border-[#e5e7ed] px-3 py-2 text-xs font-semibold text-[#697185] transition hover:border-[#cbd2e2] hover:bg-[#f8f9fc] hover:text-[#26365f]">Log out</button>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-5 pb-12 pt-7 sm:px-8 sm:pt-10 lg:px-10">
        <section className="relative overflow-hidden rounded-[22px] bg-[#202e55] px-6 py-8 text-white shadow-[0_14px_34px_rgba(31,45,83,0.12)] sm:px-9 sm:py-10 lg:px-12">
          <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border-[38px] border-white/[0.045]" />
          <div className="pointer-events-none absolute bottom-[-76px] right-[22%] h-40 w-40 rounded-full bg-[#e58b69]/15 blur-2xl" />
          <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_270px] lg:items-end">
            <div className="max-w-2xl">
              <h1 className="max-w-[700px] text-[34px] font-semibold leading-[1.12] tracking-[-0.045em] sm:text-[42px] lg:text-[48px]">Good ideas need<br className="hidden sm:block" /> the right people<span className="text-[#f0b875]">.</span></h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-[#c4cce0] sm:text-[15px]">Find collaborators, fill the missing roles and turn the project you have been thinking about into something real.</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a href="#projects" className="inline-flex h-11 items-center justify-center rounded-lg bg-[#f0b875] px-5 text-sm font-bold text-[#273252] transition hover:bg-[#f6c98e]">Explore projects</a>
                <Link to="/projects/new" className="inline-flex h-11 items-center justify-center rounded-lg border border-white/25 px-5 text-sm font-semibold text-white transition hover:bg-white/10">Post a project <span className="ml-2 text-lg leading-none">+</span></Link>
              </div>
            </div>
            <div className="relative grid grid-cols-2 gap-3 lg:pb-1">
              <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-4 backdrop-blur-sm">
                <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#b9c4df]">Projects</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{projects.length}</p>
                <p className="mt-1 text-[11px] text-[#b9c4df]">Ideas on the board</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.08] p-4 backdrop-blur-sm">
                <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#b9c4df]">Open roles</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{openRoleCount}</p>
                <p className="mt-1 text-[11px] text-[#b9c4df]">Ways to contribute</p>
              </div>
              <div className="col-span-2 flex items-center justify-between rounded-xl bg-[#f0b875] px-4 py-3 text-[#273252]">
                <div><p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#665338]">Your requests</p><p className="mt-0.5 text-xl font-bold tabular-nums">{applications.length}</p></div>
                
              </div>
            </div>
          </div>
        </section>

        <section id="projects" className="mt-10 scroll-mt-24">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6576b6]">Find your next collaboration</p>
              <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.04em] text-[#202943] sm:text-[30px]">Projects looking for people</h2>
              <p className="mt-2 text-sm text-[#7c8495]">Different skills, shared ambition.</p>
            </div>
            <label className="relative block w-full lg:max-w-[360px]">
              <span className="sr-only">Search projects</span>
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by project, type or skill…" className="h-12 w-full rounded-xl border border-[#e2e5ec] bg-white pl-11 pr-4 text-sm text-[#28334f] shadow-[0_2px_8px_rgba(26,35,58,0.025)] outline-none transition placeholder:text-[#a0a6b2] focus:border-[#9aa8d8] focus:ring-3 focus:ring-[#5268bd]/10" />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#e3e6ed] pb-4">
            <div className="flex flex-wrap gap-2">
              {[["all", "All projects"], ["open", "Open roles"], ["mine", "My requests"]].map(([value, label]) => (
                <button key={value} type="button" onClick={() => setFilter(value)} className={`rounded-lg px-4 py-2.5 text-xs font-semibold transition ${filter === value ? "bg-[#26365f] text-white shadow-sm" : "border border-[#e3e6ed] bg-white text-[#687187] hover:border-[#c5cde0] hover:text-[#26365f]"}`}>{label}</button>
              ))}
            </div>
            <p className="text-xs font-medium text-[#8a91a1]">{filteredProjects.length} {filteredProjects.length === 1 ? "project" : "projects"} shown</p>
          </div>

          {notice && <p role="status" className="mt-5 rounded-xl border border-[#d7e9dc] bg-[#eef7f0] px-4 py-3 text-sm text-[#3f7651]">{notice}</p>}

          {loading ? (
            <div className="mt-6 rounded-2xl border border-[#e4e7ee] bg-white px-5 py-16 text-center text-sm text-[#7c8495]">Loading projects…</div>
          ) : error ? (
            <div className="mt-6 rounded-2xl border border-[#f0d7d2] bg-white px-5 py-12 text-center"><p className="text-sm text-[#a24d42]">{error}</p><button type="button" onClick={loadProjects} className="mt-4 rounded-lg bg-[#26365f] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#344878]">Try again</button></div>
          ) : filteredProjects.length ? (
            <div className="mt-6 grid gap-5 xl:grid-cols-2">
              {filteredProjects.map((project, index) => <ProjectCard key={project.id} project={project} applications={applications} onApply={handleApply} onDelete={handleDeleteProject} onReport={handleReportProject} applyingId={applyingId} index={index} isOwner={Number(project.owner_id) === Number(user?.id)} />)}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-[#d9deea] bg-white px-5 py-16 text-center">
              <h3 className="mt-4 text-base font-semibold text-[#263451]">No matching projects</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#858d9e]">Try a different keyword or switch filters to see more opportunities.</p>
              <button type="button" onClick={() => { setQuery(""); setFilter("all"); }} className="mt-5 text-xs font-bold text-[#5268bd] underline underline-offset-4">Clear search and filters</button>
            </div>
          )}
        </section>

        <footer className="mt-12 flex flex-col gap-2 border-t border-[#e2e5ec] pt-5 text-xs text-[#9299a8] sm:flex-row sm:items-center sm:justify-between">
          <span>Friendlies <span className="px-1 text-[#c2c7d1]">/</span> Different skills, shared dreams.</span>
          <span>Member since {formatDate(createdAt)}</span>
        </footer>
      </div>
    </main>
  );
}
