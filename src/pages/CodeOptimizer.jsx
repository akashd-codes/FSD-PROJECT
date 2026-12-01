import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../utils/api.js";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Gauge,
  Zap,
  Code2,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import "../styles/ivory-theme.css";

const languages = ["JavaScript", "Python", "Java", "C", "C++", "TypeScript"];
const levels = ["Basic", "Balanced", "Advanced"];

export default function CodeOptimizer() {
  const [language, setLanguage] = useState("JavaScript");
  const [level, setLevel] = useState("Balanced");
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activityError, setActivityError] = useState("");
  const [copied, setCopied] = useState(false);

  const loadExample = () => {
    setLanguage("JavaScript");
    setLevel("Balanced");
    setCode(`function findEvenNumbers(numbers) {
  var result = [];

  for (var i = 0; i < numbers.length; i++) {
    if (numbers[i] % 2 === 0) {
      result.push(numbers[i]);
    }
  }

  return result;
}`);
    setResult(null);
    setError("");
    setActivityError("");
  };

  const optimizeCode = async () => {
    if (!code.trim() || loading) {
      setError("Please enter your code first.");
      return;
    }

    setLoading(true);
    setResult(null);
    setError("");
    setActivityError("");

    try {
      const data = await apiRequest("/api/ai/optimize", {
        method: "POST",
        body: JSON.stringify({ language, level, code }),
      });

      if (!data.success || !data.result) {
        throw new Error(data.message || "Unable to optimize your code.");
      }

      const optimization = data.result;
      if (
        typeof optimization.summary !== "string" ||
        typeof optimization.optimizedCode !== "string"
      ) {
        throw new Error("The optimization response is incomplete.");
      }

      setResult({
        summary: optimization.summary,
        optimizedCode: optimization.optimizedCode,
        suggestions: Array.isArray(optimization.suggestions)
          ? optimization.suggestions.filter(
              (item) =>
                item &&
                typeof item.title === "string" &&
                typeof item.description === "string"
            )
          : [],
      });

      try {
        await apiRequest("/api/activities", {
          method: "POST",
          body: JSON.stringify({
            action: "code_optimized",
            title: "Code optimized",
            description: `Optimized ${language} code using Code Optimizer.`,
          }),
        });
      } catch (activityRequestError) {
        console.error("Activity tracking error:", activityRequestError);
        setActivityError("Code optimized, but activity could not be saved.");
      }
    } catch (requestError) {
      console.error("Code optimization error:", requestError);
      setError(requestError.message || "Something went wrong while optimizing your code.");
    } finally {
      setLoading(false);
    }
  };

  const copyOptimizedCode = async () => {
    if (!result?.optimizedCode) return;

    try {
      await navigator.clipboard.writeText(result.optimizedCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (copyError) {
      console.error("Copy failed:", copyError);
      setError("Unable to copy optimized code.");
    }
  };

  const downloadOptimizedCode = () => {
    if (!result?.optimizedCode) return;

    const extension = {
      JavaScript: "js",
      Python: "py",
      Java: "java",
      C: "c",
      "C++": "cpp",
      TypeScript: "ts",
    }[language];

    const blob = new Blob([result.optimizedCode], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `optimized-code.${extension || "txt"}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const clearAll = () => {
    if (loading) return;
    setCode("");
    setResult(null);
    setError("");
    setActivityError("");
  };

  return (
    <div className="gt-page gt-app-theme min-h-screen text-[#241C0C]">
      <header className="flex items-center justify-between border-b border-[#C9A227]/25 px-5 py-4 md:px-8">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="rounded-lg border border-[#C9A227]/25 p-2 text-[#6B5F45] hover:text-[#8A6508]"
          >
            <ArrowLeft size={19} />
          </Link>
          <div className="flex items-center gap-2">
            <div className="rounded-lg gt-gold p-2 text-[#2A1E05]">
              <Code2 size={20} />
            </div>
            <span className="text-xl font-bold">codepilot</span>
          </div>
        </div>
        <Link to="/dashboard" className="text-sm text-[#6B5F45] hover:text-[#8A6508]">
          Dashboard
        </Link>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm text-[#8A6508]">
            <Sparkles size={16} />
            Performance Tool
          </div>
          <h1 className="text-3xl font-bold md:text-4xl">Code Optimizer</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6B5F45]">
            Improve readability and performance while preserving your program's behavior.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold">
                <Gauge size={19} className="text-[#8A6508]" />
                Source Code
              </h2>
              <button
                type="button"
                onClick={loadExample}
                disabled={loading}
                className="text-sm text-[#8A6508] hover:underline disabled:opacity-50"
              >
                Load example
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-[#6B5F45]">
                  Programming language
                </label>
                <select
                  value={language}
                  onChange={(event) => {
                    setLanguage(event.target.value);
                    setResult(null);
                  }}
                  disabled={loading}
                  className="w-full rounded-lg border border-[#C9A227]/25 bg-[#FFFDF8] p-3 text-sm outline-none focus:border-[#C9A227] disabled:opacity-50"
                >
                  {languages.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-[#6B5F45]">
                  Optimization level
                </label>
                <select
                  value={level}
                  onChange={(event) => {
                    setLevel(event.target.value);
                    setResult(null);
                  }}
                  disabled={loading}
                  className="w-full rounded-lg border border-[#C9A227]/25 bg-[#FFFDF8] p-3 text-sm outline-none focus:border-[#C9A227] disabled:opacity-50"
                >
                  {levels.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>
            </div>

            <label className="mb-2 mt-5 block text-sm text-[#6B5F45]">
              Source code
            </label>
            <textarea
              value={code}
              onChange={(event) => {
                setCode(event.target.value);
                setResult(null);
              }}
              placeholder="Paste your source code here..."
              spellCheck={false}
              disabled={loading}
              maxLength={20000}
              className="min-h-[350px] w-full resize-y rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4 font-mono text-sm leading-6 text-[#3A2F17] outline-none focus:border-[#C9A227] disabled:opacity-70"
            />
            <div className="mt-2 flex justify-between text-[10px] text-[#7A6C4C]">
              <span>{code ? `${code.split("\n").length} lines` : "No code added"}</span>
              <span>{code.length} / 20000 characters</span>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={optimizeCode}
                disabled={loading || !code.trim()}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg gt-gold px-5 py-3 font-semibold text-[#2A1E05] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Zap size={18} />
                {loading ? "Optimizing..." : "Optimize Code"}
              </button>
              <button
                type="button"
                onClick={clearAll}
                disabled={loading}
                className="rounded-lg border border-[#C9A227]/25 p-3 text-[#4A3F28] hover:bg-[#C9A227]/[0.08] disabled:opacity-40"
                title="Clear"
              >
                <Trash2 size={18} />
              </button>
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-700">
                {error}
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold">
                <TrendingUp size={19} className="text-[#8A6508]" />
                Optimized Result
              </h2>
              {result && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={copyOptimizedCode}
                    className="rounded-lg border border-[#C9A227]/25 p-2 text-[#6B5F45] hover:text-[#8A6508]"
                    title="Copy optimized code"
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                  <button
                    type="button"
                    onClick={downloadOptimizedCode}
                    className="rounded-lg border border-[#C9A227]/25 p-2 text-[#6B5F45] hover:text-[#8A6508]"
                    title="Download optimized code"
                  >
                    <Download size={16} />
                  </button>
                </div>
              )}
            </div>

            {!result && !loading && (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <div className="gt-bob mb-5 rounded-2xl border border-[#C9A227]/25 bg-[#C9A227]/[0.08] p-5">
                  <Zap size={35} className="text-[#8A6508]" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">Ready to optimize?</h3>
                <p className="max-w-xs text-sm leading-6 text-[#7A6C4C]">
                  Enter your code and choose an optimization level.
                </p>
              </div>
            )}

            {loading && (
              <div className="flex min-h-[420px] flex-col items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C9A227]/25 border-t-[#C9A227]" />
                <p className="mt-5 text-sm text-[#6B5F45]">Optimizing your code...</p>
              </div>
            )}

            {result && (
              <div className="gt-stagger space-y-5">
                <div className="rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4">
                  <h3 className="mb-2 text-sm font-semibold">Summary</h3>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-[#6B5F45]">
                    {result.summary}
                  </p>
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-semibold">Optimized Code</h3>
                  <textarea
                    readOnly
                    value={result.optimizedCode}
                    spellCheck={false}
                    className="min-h-[260px] w-full resize-y rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4 font-mono text-sm leading-6 text-[#3A2F17] outline-none"
                  />
                </div>

                {result.suggestions.length > 0 && (
                  <div>
                    <h3 className="mb-3 text-sm font-semibold">Suggestions</h3>
                    <div className="gt-stagger space-y-3">
                      {result.suggestions.map((item, index) => (
                        <div
                          key={`${item.title}-${index}`}
                          className="rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4"
                        >
                          <div className="flex items-start gap-2">
                            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#8A6508]" />
                            <div>
                              <h4 className="text-sm font-semibold">{item.title}</h4>
                              <p className="mt-1 text-sm leading-6 text-[#6B5F45]">
                                {item.description}
                              </p>
                              {item.impact && (
                                <span className="mt-2 inline-block rounded-full bg-[#C9A227]/10 px-2 py-1 text-[10px] text-[#8A6508]">
                                  {item.impact}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activityError && (
                  <p className="text-sm text-amber-700">{activityError}</p>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
