import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import { useAuth } from "../hooks/useAuth";
import { validateRegister } from "../utils/Validators.js";
export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [avatarName, setAvatarName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateRegister(form);
    setErrors(nextErrors);
    if (!avatarFile) { setServerError("Please upload a profile picture to create your account."); return; }
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitting(true);
    try {
      const details = new FormData();
      details.append("name", form.name.trim());
      details.append("email", form.email.trim());
      details.append("password", form.password);
      details.append("avatar", avatarFile);
      await register(details);
      navigate("/login", { state: { registered: true } });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <AuthCard
      title="Create your account"
      subtitle="Join Friendlies in under a minute"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-700">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Alert>{serverError}</Alert>
        <Input
          id="name"
          name="name"
          label="Full name"
          placeholder="Your name"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />
        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <div className="rounded-xl border border-[#e6e4df] bg-[#fafaf8] p-4">
          <label htmlFor="profile-picture" className="block text-sm font-semibold text-[#343a35]">Profile picture <span className="text-[#a45b4c]">Required</span></label>
          <p className="mt-1 text-xs text-[#858b83]">Use a clear JPG, PNG or WebP image (maximum 3 MB).</p>
          <div className="mt-3 flex items-center gap-3">
            {avatarPreview ? <img src={avatarPreview} alt="Profile preview" className="h-14 w-14 rounded-full object-cover"/> : <div className="grid h-14 w-14 place-items-center rounded-full bg-[#e9ece6] text-xl text-[#718073]">＋</div>}
            <div className="min-w-0 flex-1"><input id="profile-picture" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event)=>{const file=event.target.files?.[0];if(!file)return;if(!["image/jpeg","image/png","image/webp"].includes(file.type)){setServerError("Choose a JPG, PNG or WebP image.");event.target.value="";return;}if(file.size>3*1024*1024){setServerError("Choose an image smaller than 3 MB.");event.target.value="";return;}setServerError("");setAvatarFile(file);setAvatarName(file.name);setAvatarPreview(URL.createObjectURL(file));}} className="block w-full text-xs text-[#687168] file:mr-3 file:rounded-lg file:border-0 file:bg-[#e9ece6] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#425448]"/><p className="mt-1 truncate text-xs text-[#92938b]">{avatarName || "No image selected"}</p></div>
          </div>
        </div>
        <PasswordInput
          id="password"
          name="password"
          label="Password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}