
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";

import { useAuth } from "../hooks/useAuth";
import { validateLogin } from "../utils/Validators.js";

export default function AdminLogin() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");

    const nextErrors = validateLogin(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);

    try {
      const data = await login({
        email: form.email.trim(),
        password: form.password,
      });

      if (data.user?.role !== "admin") {
        await logout();
        setServerError(
          "Access denied. This account does not have administrator permissions."
        );
        return;
      }

      navigate("/admin/dashboard", { replace: true });
    } catch (error) {
      setServerError(error.message || "Unable to log in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Administrator access"
      subtitle="Sign in to manage the Friendlies community."
      footer={
        <>
          Not an administrator?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand-700"
          >
            User login
          </Link>
        </>
      }
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4"
      >
        <Alert>{serverError}</Alert>

        <Input
          id="email"
          name="email"
          type="email"
          label="Administrator email"
          placeholder="admin@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <PasswordInput
          id="password"
          name="password"
          label="Password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <Button
          type="submit"
          className="w-full"
          disabled={submitting}
        >
          {submitting ? "Verifying access..." : "Access admin panel"}
        </Button>
      </form>
    </AuthCard>
  );
}
