import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const SAMPLE_PROJECTS = [
  {
    id: 1,
    title: "Midnight Bus",
    type: "Song",
    has: "Lyrics, vocals",
    needs: "Music producer",
    filled: 1,
    total: 3,
  },
  {
    id: 2,
    title: "Paper Moon",
    type: "Comic",
    has: "Script",
    needs: "Artist, colorist, letterer",
    filled: 1,
    total: 4,
  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const auth = typeof useAuth === "function" ? useAuth() : {};
  const user = auth?.user;
  const logout = auth?.logout;

  const displayName = user?.name || user?.username || "Creative Student";
  const displayRole = user?.role || "student";
  const rawCreatedAt = user?.created_at || user?.createdAt;

  const formattedCreatedAt = rawCreatedAt
    ? new Date(rawCreatedAt).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Just joined";

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-amber-50/60 to-sky-50 text-slate-800 px-4 py-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 bg-white/90 backdrop-blur rounded-3xl px-6 py-4 shadow-sm border border-rose-100">
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-lg">
              F
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Friendlies Studio
              </h1>
              <p className="text-xs text-slate-500">
                Different skills, same dreams
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate("/projects/new")}
              className="rounded-2xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-medium px-4 py-2 transition cursor-pointer"
            >
              + Post a project
            </button>
            {typeof logout === "function" && (
              <button
                type="button"
                onClick={logout}
                className="rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium px-4 py-2 transition cursor-pointer"
              >
                Log out
              </button>
            )}
          </div>
        </header>

        <section className="bg-white rounded-3xl p-6 shadow-sm border border-rose-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-tr from-rose-200 to-amber-100 text-rose-700 font-bold text-xl flex items-center justify-center shrink-0">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-rose-400 font-semibold">
                  Welcome back
                </p>
                <h2 className="text-2xl font-bold text-slate-900">
                  {displayName}
                </h2>
              </div>
            </div>

            <span className="inline-flex items-center self-start sm:self-center rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-3.5 py-1.5 capitalize">
              Role: {displayRole}
            </span>
          </div>

          <div className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="rounded-2xl bg-rose-50/60 px-4 py-3">
              <p className="text-xs text-slate-500">Username / Name</p>
              <p className="font-semibold text-slate-800 mt-0.5">{displayName}</p>
            </div>
            <div className="rounded-2xl bg-amber-50/70 px-4 py-3">
              <p className="text-xs text-slate-500">Account Role</p>
              <p className="font-semibold text-slate-800 mt-0.5 capitalize">
                {displayRole}
              </p>
            </div>
            <div className="rounded-2xl bg-sky-50/70 px-4 py-3">
              <p className="text-xs text-slate-500">Created Date & Time</p>
              <p className="font-semibold text-slate-800 mt-0.5">
                {formattedCreatedAt}
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-base font-bold text-slate-800">
              Active Projects & Roles
            </h3>
            <span className="text-xs text-slate-500">
              Role completion progress
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SAMPLE_PROJECTS.map((proj) => {
              const percent = Math.round((proj.filled / proj.total) * 100);
              return (
                <div
                  key={proj.id}
                  className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-slate-900">{proj.title}</h4>
                    <span className="text-xs font-medium rounded-full bg-slate-100 text-slate-600 px-3 py-1">
                      {proj.type}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">Has:</span>{" "}
                    {proj.has}
                  </p>
                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">Needs:</span>{" "}
                    {proj.needs}
                  </p>

                  <div className="pt-1 space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>
                        {proj.filled} of {proj.total} roles filled
                      </span>
                      <span className="font-semibold text-rose-500">
                        {percent}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-rose-400 to-amber-400 transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
