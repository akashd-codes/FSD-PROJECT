import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  LockKeyhole,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import AuthBrand from "../components/auth/AuthBrand";
import { apiRequest } from "../utils/api";
import "../styles/ivory-theme.css";
import "../styles/ivory-theme.css";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      await apiRequest("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: cleanEmail }),
      });

      navigate("/reset-otp", {
        state: { email: cleanEmail },
      });
    } catch (err) {
      setError(err.message || "Unable to send OTP.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="gt-page relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12 text-[#08090B]">
      <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-[#08090B]/10 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#08090B]/[0.05] blur-[120px]" />

      <div className="gt-stagger relative z-10 w-full max-w-md">
        <div className="gt-brand mb-8">
          <AuthBrand />
        </div>

        <div className="rounded-2xl border border-[#08090B]/25 bg-[#FAF8F3] p-7 shadow-2xl shadow-[#08090B]/10 sm:p-9">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-[#08090B] bg-[#08090B]">
            <LockKeyhole size={22} className="text-[#CDF22B]" />
          </div>

          <h2 className="gt-shimmer text-2xl font-bold tracking-tight text-[#08090B]">
            Forgot your password?
          </h2>

          <p className="mt-3 text-sm leading-6 text-[#08090B]/70">
            Enter your registered email address. We'll send you a
            verification code to reset your password.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#08090B]">
                Email address
              </label>

              <div className="gt-field flex items-center gap-3 rounded-lg border border-[#08090B]/25 bg-[#FAF8F3] px-4 transition focus-within:border-[#08090B]">
                <Mail size={17} className="shrink-0 text-[#08090B]/70" />

                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  disabled={loading}
                  className="w-full bg-transparent py-3.5 text-sm text-[#08090B] outline-none placeholder:text-[#08090B]/70"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-[#08090B] bg-[#08090B]/[0.06] p-3 text-xs font-semibold text-[#08090B]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-lg gt-gold bg-[#CDF22B] ring-1 ring-inset ring-[#08090B]/35 text-[#08090B] py-3.5 text-sm font-semibold transition disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#08090B]/25 border-t-[#08090B]" />
                  Sending OTP...
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 rounded-lg border border-[#08090B]/25 bg-[#08090B]/[0.08] p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck
                size={18}
                className="mt-0.5 shrink-0 text-[#08090B]"
              />
              <div>
                <p className="text-sm font-medium text-[#08090B]">
                  Secure account recovery
                </p>
                <p className="mt-1 text-xs leading-5 text-[#08090B]/70">
                  Your password can only be changed after email
                  verification.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#08090B] transition hover:text-[#08090B]"
            >
              <ArrowLeft size={16} />
              Back to login
            </Link>
          </div>
        </div>

        <div className="mt-7 flex flex-col items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-[#08090B]/70">
            <CheckCircle2 size={14} className="text-[#08090B]" />
            Secure password recovery
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-[#08090B]/70">
            <Sparkles size={12} />
            Built for developers.
          </div>
        </div>
      </div>
    </main>
  );
}