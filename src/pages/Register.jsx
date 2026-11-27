import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { User, Mail, Lock, Eye, EyeOff } from "lucide-react";

import {
  AuthShell,
  CardHeader,
  Field,
  CheckBox,
  ErrorBanner,
  SubmitButton,
  Divider,
} from "../components/auth/AuthShell";

export default function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  // Update form fields
  function updateField(e) {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  }

  // Calculate password strength
  function getPasswordStrength(password) {
    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    return score;
  }

  const strength = getPasswordStrength(form.password);

  const strengthLabels = [
    "",
    "Very weak",
    "Weak",
    "Fair",
    "Strong",
    "Very strong",
  ];

  // Handle registration
  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    setError("");

    const cleanName = form.name.trim();
    const cleanEmail = form.email.trim().toLowerCase();

    // Validate required fields
    if (
      !cleanName ||
      !cleanEmail ||
      !form.password ||
      !form.confirmPassword
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    // Validate name
    if (cleanName.length < 2) {
      setError("Please enter a valid full name.");
      return;
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Validate password length
    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!/[A-Z]/.test(form.password)) {
      setError("Password must contain at least one uppercase letter.");
      return;
    }

    if (!/[a-z]/.test(form.password)) {
      setError("Password must contain at least one lowercase letter.");
      return;
    }

    if (!/[0-9]/.test(form.password)) {
      setError("Password must contain at least one number.");
      return;
    }

    if (!/[^A-Za-z0-9]/.test(form.password)) {
      setError("Password must contain at least one special character.");
      return;
    }

    // Validate password match
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Validate terms
    if (!form.terms) {
      setError("Please accept the Terms and Conditions.");
      return;
    }

    try {
      setLoading(true);

      // Connect to backend registration API
      const response = await fetch(
        "http://localhost:5001/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: cleanName,
            email: cleanEmail,
            password: form.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      // Navigate to OTP verification
      navigate("/verify-email", {
        state: {
          name: cleanName,
          email: cleanEmail,
        },
      });
    } catch (error) {
      console.error("Registration error:", error);

      setError(
        error.message || "Unable to register. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const passwordsMatch = form.password === form.confirmPassword;

  return (
    <AuthShell
      headline="Create your account and start building smarter."
      sub="Get an AI coding companion that helps you write, debug and understand code in one workspace."
      points={[
        "AI code generation and intelligent debugging",
        "Test generation and code review built in",
        "Secure, verified accounts",
      ]}
    >
      <CardHeader
        icon={User}
        title="Create your account"
        subtitle="Start building smarter with CodePilot."
      />

      <form onSubmit={handleSubmit} className="auth-form">
        <Field
          label="Full name"
          icon={User}
          type="text"
          name="name"
          value={form.name}
          onChange={updateField}
          placeholder="Enter your full name"
          autoComplete="name"
          required
        />

        <Field
          label="Email address"
          icon={Mail}
          type="email"
          name="email"
          value={form.email}
          onChange={updateField}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />

        {/* Password + strength */}
        <div>
          <Field
            label="Password"
            icon={Lock}
            type={showPassword ? "text" : "password"}
            name="password"
            value={form.password}
            onChange={updateField}
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            required
            right={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="auth-eye"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />

          {form.password && (
            <div>
              <div className="auth-strength-row">
                <span>Password strength</span>
                <span className={strength >= 4 ? "auth-good" : ""}>
                  {strengthLabels[strength]}
                </span>
              </div>

              <div className="auth-bars">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div
                    key={item}
                    className={`auth-bar ${strength >= item ? "on" : ""} ${
                      strength >= 4 ? "good" : ""
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Confirm password */}
        <div>
          <Field
            label="Confirm password"
            icon={Lock}
            type={showConfirm ? "text" : "password"}
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={updateField}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            required
            right={
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                aria-label={showConfirm ? "Hide password" : "Show password"}
                className="auth-eye"
              >
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />

          {form.confirmPassword && (
            <p
              className={`auth-match ${passwordsMatch ? "auth-good" : "auth-bad"}`}
            >
              {passwordsMatch ? "Passwords match" : "Passwords do not match"}
            </p>
          )}
        </div>

        {/* Terms */}
        <div className="pt-1">
          <CheckBox name="terms" checked={form.terms} onChange={updateField}>
            I agree to the Terms of Service and Privacy Policy.
          </CheckBox>
        </div>

        <ErrorBanner message={error} />

        <SubmitButton loading={loading} loadingText="Creating account...">
          Create account
        </SubmitButton>
      </form>

      <Divider>ALREADY A MEMBER?</Divider>

      <p className="auth-footer-text">
        Already have an account?{" "}
        <Link
          to="/login"
          className="auth-link"
        >
          Sign in
        </Link>
      </p>

      <div className="auth-back">
        <Link to="/">
          ← Back to home
        </Link>
      </div>
    </AuthShell>
  );
}