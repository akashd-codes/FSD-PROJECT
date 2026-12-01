import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Mail,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

import AuthBrand from "../components/auth/AuthBrand";
import { apiRequest } from "../utils/api";
import "../styles/ivory-theme.css";

export default function ResetOtp() {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email || "";

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (!email) {
      navigate("/forgot-password", { replace: true });
    }
  }, [email, navigate]);

  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setTimeout(() => {
      setTimeLeft((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft]);

  function handleChange(value, index) {
    if (!/^\d*$/.test(value)) return;

    const updated = [...otp];
    updated[index] = value.slice(-1);

    setOtp(updated);
    setError("");

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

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

  function handlePaste(e) {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;

    setOtp([
      ...pasted.split(""),
      ...Array(6 - pasted.length).fill(""),
    ]);

    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  }

  async function handleVerify(e) {
    e.preventDefault();
    setError("");

    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 6) {
      setError("Please enter all 6 digits.");
      return;
    }

    setLoading(true);

    try {
      const result = await apiRequest(
        "/api/auth/verify-reset-otp",
        {
          method: "POST",
          body: JSON.stringify({
            email,
            otp: enteredOtp,
          }),
        }
      );

      if (!result.resetToken) {
        throw new Error("Reset authorization was not returned.");
      }

      navigate("/reset-password", {
        replace: true,
        state: {
          email,
          resetToken: result.resetToken,
        },
      });
    } catch (err) {
      setError(err.message || "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (resending || timeLeft > 0) return;

    setError("");
    setResending(true);

    try {
      await apiRequest("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });

      setOtp(["", "", "", "", "", ""]);
      setTimeLeft(60);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err.message || "Unable to resend OTP.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="gt-page gt-app-theme min-h-screen text-[#241C0C] flex flex-col">
      <div className="gt-brand">
        <AuthBrand />
      </div>

      <main className="flex flex-1 items-center justify-center px-5 py-12">
        <div className="gt-stagger w-full max-w-md">
          <div className="rounded-2xl border border-[#C9A227]/25 bg-white p-8 shadow-2xl shadow-[#8A6508]/10">
            <Link
              to="/forgot-password"
              className="mb-8 inline-flex items-center gap-2 text-sm text-[#6B5F45] hover:text-[#8A6508]"
            >
              <ArrowLeft size={16} /> Back
            </Link>

            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C9A227]/15">
              <ShieldCheck size={28} className="text-[#8A6508]" />
            </div>

            <h1 className="text-3xl font-bold">Verify your email</h1>

            <p className="mt-3 text-sm leading-6 text-[#6B5F45]">
              Enter the six-digit code sent to your email address.
            </p>

            {email && (
              <p className="mt-3 text-sm text-[#241C0C]">
                <Mail size={15} className="mr-2 inline text-[#8A6508]" />
                {email}
              </p>
            )}

            <form onSubmit={handleVerify}>
              <div className="mt-8 flex justify-between gap-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={1}
                    value={digit}
                    disabled={loading}
                    onChange={(e) =>
                      handleChange(e.target.value, index)
                    }
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onPaste={handlePaste}
                    className={`${digit ? "gt-filled " : ""}h-14 w-full min-w-0 max-w-12 rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] text-center text-xl font-bold text-[#241C0C] outline-none focus:border-[#C9A227] disabled:opacity-60`}
                  />
                ))}
              </div>

              {error && (
                <p role="alert" className="mt-4 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl gt-gold text-[#2A1E05] py-3 font-semibold disabled:opacity-60"
              >
                {loading ? "Verifying..." : "Verify OTP"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-[#6B5F45]">
              {timeLeft > 0 ? (
                <p>
                  Resend code in{" "}
                  <span className="font-semibold text-[#8A6508]">
                    {timeLeft}s
                  </span>
                </p>
              ) : (
                <button
                  onClick={handleResend}
                  disabled={resending}
                  className="inline-flex items-center gap-2 text-[#8A6508] hover:underline disabled:opacity-60"
                >
                  <RefreshCw
                    size={15}
                    className={resending ? "animate-spin" : ""}
                  />
                  {resending ? "Sending..." : "Resend OTP"}
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}