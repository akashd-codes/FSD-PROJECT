import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../utils/api.js";

import {
  ArrowLeft,
  Code2,
  Search,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  Trash2,
  Sparkles,
  FileCode2,
  Check,
} from "lucide-react";
import "../styles/ivory-theme.css";

const languages = [
  "JavaScript",
  "Python",
  "Java",
  "C",
  "C++",
  "TypeScript",
];

function CodeReview() {
  const [language, setLanguage] = useState("JavaScript");
  const [code, setCode] = useState("");
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activityError, setActivityError] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // ==========================================
  // LOAD EXAMPLE
  // ==========================================

  const loadExample = () => {
    setLanguage("JavaScript");

    setCode(`function calculateTotal(items) {
  var total = 0;

  for (var i = 0; i < items.length; i++) {
    total = total + items[i].price;
  }

  console.log("Total:", total);
  return total;
}`);

    setReview(null);
    setError("");
    setActivityError("");
    setCopied(false);
  };

  // ==========================================
  // REVIEW CODE
  // ==========================================

  const reviewCode = async () => {
    if (!code.trim() || loading) {
      setError("Please enter your code first.");
      return;
    }

    setLoading(true);
    setReview(null);
    setError("");
    setActivityError("");
    setCopied(false);

    try {
      const data = await apiRequest("/api/ai/review", {
        method: "POST",
        body: JSON.stringify({
          language,
          code,
        }),
      });

      if (!data.success || !data.result) {
        throw new Error(
          data.message || "Unable to review your code."
        );
      }

      const result = data.result;

      if (
        typeof result.score !== "number" ||
        typeof result.summary !== "string" ||
        !Array.isArray(result.findings) ||
        !Array.isArray(result.suggestions)
      ) {
        throw new Error(
          "The review response is incomplete. Please try again."
        );
      }

      const validFindings = result.findings
        .filter(
          (item) =>
            item &&
            typeof item.title === "string" &&
            typeof item.description === "string"
        )
        .map((item) => ({
          type: [
            "warning",
            "danger",
            "info",
            "success",
          ].includes(item.type)
            ? item.type
            : "info",
          title: item.title,
          description: item.description,
        }));

      const validSuggestions = result.suggestions.filter(
        (item) => typeof item === "string" && item.trim()
      );

      setReview({
        score: Math.max(
          0,
          Math.min(100, Math.round(result.score))
        ),
        summary: result.summary,
        findings: validFindings,
        suggestions: validSuggestions,
      });

      // Save code review activity.
      try {
        await apiRequest("/api/activities", {
          method: "POST",
          body: JSON.stringify({
            action: "code_reviewed",
            title: "Code reviewed",
            description: `Reviewed ${language} code using Code Review.`,
          }),
        });
      } catch (activityError) {
        console.error(
          "Activity tracking error:",
          activityError
        );

        setActivityError(
          "Code review completed, but activity could not be saved."
        );
      }
    } catch (err) {
      console.error("Code review error:", err);

      setError(
        err.message || "Something went wrong while reviewing your code."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // COPY CODE
  // ==========================================

  const copyCode = async () => {
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
      setError("Unable to copy code.");
    }
  };

  // ==========================================
  // DOWNLOAD REVIEW REPORT
  // ==========================================

  const downloadReview = () => {
    if (!review) return;

    const report = [
      "CODEPILOT - CODE REVIEW REPORT",
      "",
      `Language: ${language}`,
      `Review Score: ${review.score}/100`,
      "",
      "SUMMARY",
      review.summary,
      "",
      "FINDINGS",
      ...review.findings.map(
        (item, index) =>
          `${index + 1}. [${item.type.toUpperCase()}] ${item.title}\n${item.description}`
      ),
      "",
      "SUGGESTIONS",
      ...review.suggestions.map(
        (item, index) => `${index + 1}. ${item}`
      ),
      "",
      "Note: This is an AI-generated review, not a substitute for testing or dedicated security analysis.",
    ].join("\n");

    const blob = new Blob([report], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "code-review-report.txt";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // ==========================================
  // CLEAR WORKSPACE
  // ==========================================

  const clearAll = () => {
    if (loading) return;

    setCode("");
    setReview(null);
    setError("");
    setActivityError("");
    setCopied(false);
  };

  // ==========================================
  // FINDING STYLES
  // ==========================================

  const findingStyle = {
    warning: {
      icon: AlertTriangle,
      color: "text-amber-700",
      background: "bg-yellow-400/10",
    },
    danger: {
      icon: ShieldCheck,
      color: "text-red-700",
      background: "bg-red-400/10",
    },
    info: {
      icon: Search,
      color: "text-[#8A6508]",
      background: "bg-blue-400/10",
    },
    success: {
      icon: CheckCircle2,
      color: "text-green-700",
      background: "bg-lime-400/10",
    },
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="gt-page gt-app-theme min-h-screen text-[#241C0C]">

      {/* Header */}

      <header className="flex items-center justify-between border-b border-[#C9A227]/25 px-5 py-4 md:px-8">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="rounded-lg border border-[#C9A227]/25 p-2 text-[#6B5F45] hover:text-[#8A6508]"
          >
            <ArrowLeft size={19} />
          </Link>

          <div className="flex items-center gap-2">
            <div className="rounded-lg gt-gold text-[#2A1E05] p-2">
              <Code2 size={20} />
            </div>

            <span className="text-xl font-bold">
              codepilot
            </span>
          </div>
        </div>

        <Link
          to="/dashboard"
          className="text-sm text-[#6B5F45] hover:text-[#8A6508]"
        >
          Dashboard
        </Link>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 md:px-8">

        {/* Heading */}

        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm text-[#8A6508]">
            <Sparkles size={16} />
            Code Quality Tool
          </div>

          <h1 className="text-3xl font-bold md:text-4xl">
            Code Review
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6B5F45]">
            Analyze your code for readability, quality, potential bugs,
            and security concerns.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">

          {/* Source code panel */}

          <section className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold">
                <FileCode2 size={19} className="text-[#8A6508]" />
                Your Code
              </h2>

              <button
                onClick={loadExample}
                disabled={loading}
                className="text-sm text-[#8A6508] hover:underline disabled:opacity-50"
              >
                Load example
              </button>
            </div>

            <label className="mb-2 block text-sm text-[#6B5F45]">
              Programming language
            </label>

            <select
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value);
                setReview(null);
              }}
              disabled={loading}
              className="mb-5 w-full rounded-lg border border-[#C9A227]/25 bg-[#FFFDF8] p-3 text-sm outline-none focus:border-[#C9A227] disabled:opacity-50"
            >
              {languages.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <label className="mb-2 block text-sm text-[#6B5F45]">
              Source code
            </label>

            <textarea
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setReview(null);
              }}
              placeholder="Paste your source code here..."
              spellCheck={false}
              disabled={loading}
              className="min-h-[350px] w-full resize-y rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4 font-mono text-sm leading-6 text-[#3A2F17] outline-none focus:border-[#C9A227] disabled:opacity-70"
            />

            <div className="mt-2 flex justify-between text-[10px] text-[#7A6C4C]">
              <span>
                {code ? `${code.split("\n").length} lines` : "No code added"}
              </span>

              <span>
                {code.length} / 30000 characters
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={reviewCode}
                disabled={loading || !code.trim()}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg gt-gold text-[#2A1E05] px-5 py-3 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Search size={18} />

                {loading ? "Reviewing..." : "Review Code"}
              </button>

              <button
                onClick={copyCode}
                disabled={!code}
                className="rounded-lg border border-[#C9A227]/25 p-3 text-[#4A3F28] hover:bg-[#C9A227]/[0.08] disabled:opacity-40"
                title="Copy code"
              >
                {copied ? (
                  <Check size={18} />
                ) : (
                  <Copy size={18} />
                )}
              </button>

              <button
                onClick={clearAll}
                disabled={loading}
                className="rounded-lg border border-[#C9A227]/25 p-3 text-[#4A3F28] hover:bg-[#C9A227]/[0.08] disabled:opacity-40"
                title="Clear"
              >
                <Trash2 size={18} />
              </button>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}
          </section>

          {/* Review results panel */}

          <section className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold">
                <ShieldCheck size={19} className="text-[#8A6508]" />
                Review Results
              </h2>

              {review && (
                <button
                  onClick={downloadReview}
                  className="flex items-center gap-2 text-sm text-[#6B5F45] hover:text-[#8A6508]"
                >
                  <Download size={16} />
                  Download
                </button>
              )}
            </div>

            {!review && !loading && (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <div className="gt-bob mb-5 rounded-2xl border border-[#C9A227]/25 bg-[#C9A227]/[0.08] p-5">
                  <Search size={35} className="text-[#8A6508]" />
                </div>

                <h3 className="mb-2 text-lg font-semibold">
                  Ready to review your code?
                </h3>

                <p className="max-w-xs text-sm leading-6 text-[#7A6C4C]">
                  Enter your code and click Review Code to see the analysis.
                </p>
              </div>
            )}

            {loading && (
              <div className="flex min-h-[420px] flex-col items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C9A227]/25 border-t-[#C9A227]" />

                <p className="mt-5 text-sm text-[#6B5F45]">
                  Analyzing your code...
                </p>

                <p className="mt-2 text-xs text-[#8C7D5A]">
                  Checking code quality, bugs, and security.
                </p>
              </div>
            )}

            {review && (
              <div className="gt-stagger space-y-6">

                {/* Quality score */}

                <div className="rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-[#6B5F45]">
                        Code quality score
                      </p>

                      <p className="mt-2 text-4xl font-bold">
                        {review.score}
                        <span className="text-lg text-[#7A6C4C]">
                          /100
                        </span>
                      </p>
                    </div>

                    <div className="rounded-full bg-lime-400/10 p-4">
                      <CheckCircle2
                        size={28}
                        className="text-[#8A6508]"
                      />
                    </div>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#C9A227]/[0.08]">
                    <div
                      className="gt-bar h-full rounded-full bg-[#B8860B] transition-all"
                      style={{
                        width: `${review.score}%`,
                      }}
                    />
                  </div>

                  <p className="mt-3 text-[10px] leading-5 text-[#7A6C4C]">
                    This is an AI-estimated quality score, not a measured
                    test or benchmark result.
                  </p>
                </div>

                {/* Summary */}

                <div>
                  <h3 className="mb-2 font-semibold">
                    Summary
                  </h3>

                  <p className="whitespace-pre-wrap text-sm leading-6 text-[#6B5F45]">
                    {review.summary}
                  </p>
                </div>

                {/* Findings */}

                <div>
                  <h3 className="mb-3 font-semibold">
                    Findings ({review.findings.length})
                  </h3>

                  {review.findings.length === 0 ? (
                    <div className="rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4 text-sm text-[#6B5F45]">
                      No significant findings were returned. This does not
                      guarantee that the code is free of bugs or security issues.
                    </div>
                  ) : (
                    <div className="gt-stagger space-y-3">
                      {review.findings.map((item, index) => {
                        const style =
                          findingStyle[item.type] ||
                          findingStyle.info;

                        const Icon = style.icon;

                        return (
                          <div
                            key={index}
                            className="rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4"
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className={`rounded-lg p-2 ${style.background}`}
                              >
                                <Icon
                                  size={18}
                                  className={style.color}
                                />
                              </div>

                              <div>
                                <h4 className="text-sm font-semibold">
                                  {item.title}
                                </h4>

                                <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#6B5F45]">
                                  {item.description}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Suggestions */}

                <div>
                  <h3 className="mb-3 font-semibold">
                    Improvement Suggestions
                  </h3>

                  {review.suggestions.length === 0 ? (
                    <p className="text-sm text-[#7A6C4C]">
                      No additional suggestions were returned.
                    </p>
                  ) : (
                    <ul className="gt-stagger space-y-3">
                      {review.suggestions.map((item, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2 text-sm leading-6 text-[#6B5F45]"
                        >
                          <CheckCircle2
                            size={16}
                            className="mt-1 shrink-0 text-[#8A6508]"
                          />

                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {activityError && (
                  <p className="text-sm text-amber-700">
                    {activityError}
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default CodeReview;