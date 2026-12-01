import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";

import AuthBrand from "../components/auth/AuthBrand";
import { apiRequest } from "../utils/api";
import "../styles/ivory-theme.css";

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email || "";
  const resetToken = location.state?.resetToken || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email || !resetToken) {
      setError(
        "Your reset session is missing or expired. Please verify your email again."
      );
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setError("Include at least one uppercase letter.");
      return;
    }

    if (!/[a-z]/.test(password)) {
      setError("Include at least one lowercase letter.");
      return;
    }

    if (!/[0-9]/.test(password)) {
      setError("Include at least one number.");
      return;
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
      setError("Include at least one special character.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await apiRequest("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          email,
          resetToken,
          password,
          confirmPassword,
        }),
      });

      setSuccess(true);
    } catch (err) {
      setError(err.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="gt-page gt-app-theme min-h-screen text-[#241C0C]">
      <div className="gt-brand">
        <AuthBrand />
      </div>

      <main className="flex min-h-[85vh] items-center justify-center px-5 py-12">
        <div className="gt-stagger w-full max-w-md">
          {success ? (
            <div className="rounded-2xl border border-[#C9A227]/25 bg-white p-8 text-center gt-pop gt-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#B8860B]/10">
                <CheckCircle2
                  size={36}
                  className="text-[#8A6508]"
                />
              </div>

              <h1 className="text-3xl font-bold">
                Password reset successful!
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#6B5F45]">
                Your new password has been saved securely. You can
                now log in with your new password.
              </p>

              <button
                onClick={() => navigate("/login", { replace: true })}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl gt-gold text-[#2A1E05] py-3 font-semibold"
              >
                Go to Login <ArrowRight size={18} />
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#C9A227]/25 bg-white p-8 shadow-2xl shadow-[#8A6508]/10">
              <Link
                to="/login"
                className="mb-8 inline-flex items-center gap-2 text-sm text-[#6B5F45] hover:text-[#8A6508]"
              >
                <ArrowLeft size={16} /> Back to Login
              </Link>

              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C9A227]/15">
                <LockKeyhole
                  size={28}
                  className="text-[#8A6508]"
                />
              </div>

              <h1 className="text-3xl font-bold">
                Create new password
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#6B5F45]">
                Choose a strong password that you haven't used before.
              </p>

              {email && (
                <p className="mt-3 text-sm text-[#6B5F45]">
                  Account: <span className="text-[#241C0C]">{email}</span>
                </p>
              )}

              <form onSubmit={handleSubmit} className="gt-stagger mt-8 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    New password
                  </label>

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      disabled={loading}
                      required
                      className="w-full rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] px-4 py-3 pr-12 text-[#241C0C] outline-none focus:border-[#C9A227]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-3.5 text-[#6B5F45]"
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Confirm new password
                  </label>

                  <div className="relative">
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) =>
                        setConfirmPassword(e.target.value)
                      }
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      disabled={loading}
                      required
                      className="w-full rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] px-4 py-3 pr-12 text-[#241C0C] outline-none focus:border-[#C9A227]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-4 top-3.5 text-[#6B5F45]"
                    >
                      {showConfirm ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-[#C9A227]/[0.08] p-4 text-xs text-[#6B5F45]">
                  Your password must contain:
                  <ul className="mt-2 space-y-1">
                    <li>• At least 8 characters</li>
                    <li>• One uppercase and one lowercase letter</li>
                    <li>• One number</li>
                    <li>• One special character</li>
                  </ul>
                </div>

                {error && (
                  <p role="alert" className="text-sm text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl gt-gold text-[#2A1E05] py-3 font-semibold disabled:opacity-60"
                >
                  {loading ? "Updating password..." : "Reset Password"}
                  {!loading && <ArrowRight size={18} />}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}