import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import AvatarUploader from "../components/profile/AvatarUploader.jsx";

export default function Profile() {
  const { user } = useAuth();
  return <main className="min-h-screen bg-[#f5f6f9] px-4 py-8 text-[#202943] sm:px-6 lg:px-10">
    <div className="mx-auto w-full max-w-[1280px]">
      <Link to={user?.role === "admin" ? "/admin/dashboard" : "/dashboard"} className="text-sm font-semibold text-[#5268a8] hover:underline">← Back to dashboard</Link>
      <div className="mt-6">
        <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#a45b4c]">Account settings</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Your profile</h1>
        <p className="mt-2 text-sm text-[#7c8495]">Manage your public identity on Friendlies.</p>
      </div>
      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,.8fr)]">
        <AvatarUploader />
        <section className="rounded-2xl border border-[#e6e8ee] bg-white p-6">
          <h2 className="text-lg font-semibold text-[#263451]">Account details</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-[#9299a8]">Name</dt><dd className="mt-1 font-medium text-[#263451]">{user?.name}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-[#9299a8]">Email</dt><dd className="mt-1 break-all font-medium text-[#263451]">{user?.email}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-[#9299a8]">Account type</dt><dd className="mt-1 font-medium capitalize text-[#263451]">{user?.role}</dd></div>
            <div><dt className="text-xs font-semibold uppercase tracking-wide text-[#9299a8]">Member since</dt><dd className="mt-1 font-medium text-[#263451]">{user?.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}</dd></div>
          </dl>
        </section>
      </div>
    </div>
  </main>;
}
