import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, Lock, ArrowLeft } from "lucide-react";

import {
  AuthShell,
  CardHeader,
  Field,
  CheckBox,
  ErrorBanner,
  SubmitButton,
  Divider,
} from "../components/auth/AuthShell";

const API_URL = "/api/auth";

export default function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError("Please fill in all fields.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      // Fixed: was missing parentheses around the template literal
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: cleanEmail,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.token) {
        throw new Error("Login response did not contain an authentication token.");
      }

      // Save the token according to the Remember Me selection.
      const storage = remember ? localStorage : sessionStorage;

      // Remove an older token from the other storage location.
      localStorage.removeItem("codepilot_token");
      sessionStorage.removeItem("codepilot_token");

      storage.setItem("codepilot_token", data.token);

      if (data.user) {
        storage.setItem("codepilot_user", JSON.stringify(data.user));
      }

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      headline="Welcome back to your development workspace."
      sub="Sign in to continue with your projects and your AI coding assistant."
      points={[
        "Generate, debug and optimize code",
        "Run and test inside one workspace",
        "Built for developers, powered by AI",
      ]}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <CardHeader
          title="Sign in"
          subtitle="Enter your details to access your account."
        />

        <form onSubmit={handleSubmit} className="mt-2 space-y-5">
          <Field
            label="Email address"
            icon={Mail}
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
          />

          <Field
            label="Password"
            icon={Lock}
            labelRight={
              <Link
                to="/forgot-password"
                className="auth-link text-xs"
              >
                Forgot password?
              </Link>
            }
            type={showPassword ? "text" : "password"}
            name="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            minLength={8}
            right={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="shrink-0 rounded-md p-1 text-[#08090B]/70 transition-colors hover:bg-[#08090B]/5 hover:text-[#08090B]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />

          <div className="flex items-center justify-between pt-1">
            <CheckBox
              name="remember"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            >
              Remember me
            </CheckBox>
          </div>

          <ErrorBanner message={error} />

          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.985 }}>
            <SubmitButton loading={loading} loadingText="Signing in...">
              Sign in
            </SubmitButton>
          </motion.div>
        </form>

        <div className="mt-8">
          <Divider>NEW TO CODEPILOT?</Divider>
        </div>

        <p className="mt-6 text-center text-sm text-[#08090B]/70">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="auth-link"
          >
            Create account
          </Link>
        </p>

        <div className="mt-10 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-[#08090B]/70 transition-colors hover:text-[#08090B]"
          >
            <ArrowLeft size={15} />
            Back to home
          </Link>
        </div>
      </motion.div>
    </AuthShell>
  );
}