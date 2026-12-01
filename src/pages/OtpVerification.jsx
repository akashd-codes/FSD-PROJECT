import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  Mail,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Lock,
} from "lucide-react";

import AuthBrand from "../components/auth/AuthBrand";
import "../styles/ivory-theme.css";

const API_URL = "/api/auth";

export default function OtpVerification() {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email || "";
  const name = location.state?.name || "";

  const inputRefs = useRef([]);

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(300);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0 || success) return;

    const timer = setInterval(() => {
      setTimeLeft((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, success]);

  // Format timer
  const formattedTime = `${String(Math.floor(timeLeft / 60)).padStart(
    2,
    "0"
  )}:${String(timeLeft % 60).padStart(2, "0")}`;

  // Handle OTP input
  function handleOtpChange(value, index) {
    if (!/^\d*$/.test(value)) return;

    setError("");
    setResendMessage("");

    const updatedOtp = [...otp];
    updatedOtp[index] = value.slice(-1);

    setOtp(updatedOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  // Handle keyboard navigation
  function handleKeyDown(e, index) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  // Handle pasted OTP
  function handlePaste(e) {
    e.preventDefault();

    const pastedValue = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedValue) return;

    const updatedOtp = Array(6).fill("");

    pastedValue.split("").forEach((digit, index) => {
      updatedOtp[index] = digit;
    });

    setOtp(updatedOtp);
    setError("");

    const nextIndex = Math.min(pastedValue.length, 5);
    inputRefs.current[nextIndex]?.focus();
  }

  // Verify real OTP through backend
  async function handleVerify(e) {
    e.preventDefault();

    setError("");
    setResendMessage("");

    const enteredOtp = otp.join("");

    if (!email) {
      setError("Email address is missing. Please register again.");
      return;
    }

    if (enteredOtp.length !== 6) {
      setError("Please enter all 6 digits.");
      return;
    }

    if (timeLeft <= 0) {
      setError("OTP has expired. Please request a new OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp: enteredOtp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "OTP verification failed.");
      }

      setSuccess(true);
      setOtp(["", "", "", "", "", ""]);
    } catch (err) {
      console.error("OTP verification error:", err);
      setError(err.message || "Unable to verify OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Resend real OTP through backend
  async function handleResend() {
    if (!email || resendLoading) return;

    setError("");
    setResendMessage("");

    try {
      setResendLoading(true);

      const response = await fetch(`${API_URL}/resend-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to resend OTP.");
      }

      setOtp(["", "", "", "", "", ""]);
      setTimeLeft(300);

      setResendMessage(
        data.message || "A new verification code has been sent to your email."
      );

      inputRefs.current[0]?.focus();
    } catch (err) {
      console.error("Resend OTP error:", err);
      setError(err.message || "Unable to resend OTP. Please try again.");
    } finally {
      setResendLoading(false);
    }
  }

  // Success screen
  if (success) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAF8F3] px-5 py-12">
        <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-[#08090B]/40 blur-[110px]" />

        <div className="relative z-10 w-full max-w-md">
          <div className="mb-8">
            <AuthBrand theme="gold" />
          </div>

          <div className="rounded-2xl border border-[#08090B]/25 bg-[#FAF8F3] p-8 text-center shadow-[0_24px_70px_rgba(8,9,11,0.12)] sm:p-10">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-[#08090B] bg-[#08090B]">
              <CheckCircle2 size={34} className="text-[#CDF22B]" />
            </div>

            <h2 className="text-2xl font-bold text-[#08090B]">
              Email verified!
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#08090B]/70">
              Great job{name ? `, ${name}` : ""}! Your email has been
              successfully verified.
            </p>

            <div className="mt-6 rounded-lg border border-[#08090B]/25 bg-[#FAF8F3] p-4">
              <p className="text-sm text-[#08090B]">
                <ShieldCheck size={16} className="mr-2 inline" />
                Verification successful
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/login", { replace: true })}
              className="group gt-gold bg-[#CDF22B] ring-1 ring-inset ring-[#08090B]/35 mt-7 flex w-full items-center justify-center gap-2 rounded-lg py-3.5 text-sm font-semibold text-[#08090B] transition"
            >
              Continue to login
              <ArrowRight
                size={17}
                className="transition group-hover:translate-x-1"
              />
            </button>

            <p className="mt-5 text-xs text-[#08090B]/70">
              CodePilot · Your intelligent coding companion
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAF8F3] px-5 py-12">
      {/* Background effects */}
      <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-[#08090B]/40 blur-[110px]" />

      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#08090B]/10 blur-[120px]" />

      <div className="relative z-10 w-full max-w-md">
        {/* Brand */}
        <div className="mb-8">
          <AuthBrand theme="gold" />
        </div>

        {/* OTP Card */}
        <div className="rounded-2xl border border-[#08090B]/25 bg-[#FAF8F3] p-7 shadow-[0_24px_70px_rgba(8,9,11,0.12)] sm:p-9">
          {/* Icon */}
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-[#08090B] bg-[#08090B]">
            <Mail size={22} className="text-[#CDF22B]" />
          </div>

          {/* Heading */}
          <h2 className="text-2xl font-bold tracking-tight text-[#08090B]">
            Verify your email
          </h2>

          <p className="mt-3 text-sm leading-6 text-[#08090B]/70">
            We've sent a six-digit verification code to:
          </p>

          <p className="mt-2 break-all text-sm font-semibold text-[#08090B]">
            {email || "No email address received"}
          </p>

          {/* OTP Form */}
          <form onSubmit={handleVerify} className="mt-8">
            <label className="mb-3 block text-sm font-medium text-[#08090B]">
              Enter verification code
            </label>

            {/* Six OTP Inputs */}
            <div className="flex justify-between gap-2 sm:gap-3">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputRefs.current[index] = element;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  value={digit}
                  onChange={(e) =>
                    handleOtpChange(e.target.value, index)
                  }
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  onPaste={index === 0 ? handlePaste : undefined}
                  aria-label={`OTP digit ${index + 1}`}
                  className="h-12 min-w-0 flex-1 rounded-lg border border-[#08090B]/30 bg-[#FAF8F3] text-center text-xl font-bold text-[#08090B] outline-none transition focus:border-[#08090B] focus:ring-2 focus:ring-[#08090B]/20 sm:h-14"
                />
              ))}
            </div>

            {/* Timer */}
            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs text-[#08090B]/70">
                {timeLeft > 0 ? "Code expires in" : "Code expired"}
              </span>

              <span
                className={`text-sm font-semibold ${
                  timeLeft > 0 ? "text-[#08090B]" : "font-semibold text-[#08090B]"
                }`}
              >
                {formattedTime}
              </span>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-[#08090B] bg-[#08090B]/[0.06] p-3 text-xs leading-5 font-semibold text-[#08090B]"
              >
                {error}
              </div>
            )}

            {/* Resend Message */}
            {resendMessage && (
              <div className="mt-5 rounded-lg border border-[#08090B]/25 bg-[#FAF8F3] p-3 text-xs text-[#08090B]">
                {resendMessage}
              </div>
            )}

            {/* Verify Button */}
            <button
              type="submit"
              disabled={loading || !email}
              className="group gt-gold bg-[#CDF22B] ring-1 ring-inset ring-[#08090B]/35 mt-7 flex w-full items-center justify-center gap-2 rounded-lg py-3.5 text-sm font-semibold text-[#08090B] shadow-lg shadow-[#08090B]/15 transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                "Verifying..."
              ) : (
                <>
                  Verify email
                  <ArrowRight
                    size={17}
                    className="transition group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          {/* Resend OTP */}
          <div className="mt-7 text-center">
            <p className="text-sm text-[#08090B]/70">
              Didn't receive the code?
            </p>

            <button
              type="button"
              onClick={handleResend}
              disabled={resendLoading || !email}
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#08090B] transition hover:text-[#08090B] disabled:cursor-not-allowed disabled:text-[#08090B]/70"
            >
              <RefreshCw
                size={15}
                className={resendLoading ? "animate-spin" : ""}
              />
              {resendLoading ? "Sending..." : "Resend OTP"}
            </button>
          </div>

          {/* Security Notice */}
          <div className="mt-7 rounded-lg border border-[#08090B]/20 bg-[#FAF8F3] p-3">
            <div className="flex items-start gap-2">
              <Lock size={15} className="mt-0.5 shrink-0 text-[#08090B]" />

              <p className="text-xs leading-5 text-[#08090B]/70">
                Your verification code is securely processed by CodePilot.
                Never share your OTP with anyone.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-7 flex flex-col items-center gap-4">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 text-sm text-[#08090B]/70 transition hover:text-[#08090B]"
          >
            <ArrowLeft size={15} />
            Back to registration
          </Link>

          <div className="flex items-center gap-2 text-xs text-[#08090B]/70">
            <ShieldCheck size={14} className="text-[#08090B]" />
            Your account security matters.
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-[#08090B]/70">
            <Sparkles size={12} className="text-[#08090B]" />
            Built for developers, powered by intelligence.
          </div>
        </div>
      </div>
    </main>
  );
}