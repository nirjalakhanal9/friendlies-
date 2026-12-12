import { Link } from "react-router-dom";

export default function GetStarted() {
  return (
    <div className="min-h-screen bg-teal-50/40 text-slate-900 flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-teal-700">
          Friendlies
        </Link>
        <Link
          to="/login"
          className="text-sm font-medium text-slate-700 hover:text-teal-700"
        >
          Log in
        </Link>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 text-center">
        <span className="inline-block px-3 py-1 rounded-md bg-teal-100 text-teal-800 text-xs font-semibold mb-4">
          Get Started
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-3">
          Set up your Friendlies account
        </h1>
        <p className="text-slate-600 max-w-xl mx-auto mb-10">
          Choose how you want to continue into the campus portal.
        </p>

        <div className="grid sm:grid-cols-2 gap-6 text-left">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-2">
                Student Account
              </h2>
              <p className="text-sm text-slate-600 mb-6">
                View courses, check schedules, and access your student profile.
              </p>
            </div>
            <Link
              to="/register?role=student"
              className="inline-flex justify-center items-center px-4 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 transition"
            >
              Create Student Account
            </Link>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-2">
                Existing Member
              </h2>
              <p className="text-sm text-slate-600 mb-6">
                Already registered in Friendlies? Sign in to open your dashboard.
              </p>
            </div>
            <Link
              to="/login"
              className="inline-flex justify-center items-center px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 transition"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
