import { useState } from "react";
import { useLocation } from "react-router-dom";
import { apiRequest } from "../utils/api.js";
import BackToDashboard from "../components/BackToDashboard.jsx";
import {
  Bug,
  Sparkles,
  Code2,
  ChevronDown,
  Copy,
  Download,
  Trash2,
  RefreshCw,
  Check,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  FileCode2,
  Terminal,
  ShieldCheck,
} from "lucide-react";
import "../styles/ivory-theme.css";

const languages = [
  "Python",
  "Java",
  "JavaScript",
  "C",
  "C++",
  "TypeScript",
  "HTML",
  "CSS",
  "SQL",
];

const exampleCode = `def calculate_average(numbers):
    total = 0

    for number in numbers:
        total += number

    average = total / len(numbers)
    pritn("Average:", average)

calculate_average([10, 20, 30])`;

const getExtension = (language) => {
  const extensions = {
    Python: "py",
    Java: "java",
    JavaScript: "js",
    C: "c",
    "C++": "cpp",
    TypeScript: "ts",
    HTML: "html",
    CSS: "css",
    SQL: "sql",
  };

  return extensions[language] || "txt";
};

export default function DebugAssistant() {
  const location = useLocation();
  const [language, setLanguage] = useState(
    location.state?.language || "Python"
  );
  const [sourceCode, setSourceCode] = useState(location.state?.code || "");
  const [errorMessage, setErrorMessage] = useState(
    location.state?.errorMessage || ""
  );
  const [correctedCode, setCorrectedCode] = useState("");
  const [debugResult, setDebugResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activityError, setActivityError] = useState("");

  // Call the backend debugging endpoint.
  async function handleDebug() {
    if (!sourceCode.trim() || loading) return;

    setLoading(true);
    setDebugResult(null);
    setCorrectedCode("");
    setCopied(false);
    setActivityError("");

    try {
      const data = await apiRequest("/api/ai/debug", {
        method: "POST",
        body: JSON.stringify({
          language,
          code: sourceCode,
          errorMessage: errorMessage.trim(),
        }),
      });

      if (!data.success || !data.result) {
        throw new Error(
          data.message || "Unable to analyze the code."
        );
      }

      const result = data.result;

      if (
        !result.title ||
        !result.explanation ||
        typeof result.correctedCode !== "string"
      ) {
        throw new Error(
          "The debugging service returned an incomplete result. Please try again."
        );
      }

      setDebugResult({
        title: result.title,
        type: result.type || "Code analysis",
        explanation: result.explanation,
        fix: result.fix || "Review the explanation and suggested code.",
      });

      setCorrectedCode(result.correctedCode);

      // Save activity only when the suggested code changes the source.
      if (result.correctedCode.trim() !== sourceCode.trim()) {
        try {
          await apiRequest("/api/activities", {
            method: "POST",
            body: JSON.stringify({
              action: "bug_fixed",
              title: "Code debugged",
              description: `Analyzed and corrected ${language} code using Debug Assistant.`,
            }),
          });
        } catch (error) {
          console.error("Activity recording failed:", error);
          setActivityError(
            "Debugging completed, but activity could not be saved."
          );
        }
      }
    } catch (error) {
      console.error("Debugging error:", error);
      setActivityError(
        error.message || "Something went wrong while debugging."
      );
    } finally {
      setLoading(false);
    }
  }

  // Copy suggested code.
  async function handleCopy() {
    if (!correctedCode) return;

    try {
      await navigator.clipboard.writeText(correctedCode);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Copy failed:", error);
      setCopied(false);
      setActivityError("Unable to copy code. Please try again.");
    }
  }

  // Download suggested code.
  function handleDownload() {
    if (!correctedCode) return;

    const blob = new Blob([correctedCode], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `codepilot-debugged.${getExtension(language)}`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Clear the complete workspace.
  function handleClear() {
    setSourceCode("");
    setErrorMessage("");
    setCorrectedCode("");
    setDebugResult(null);
    setCopied(false);
    setActivityError("");
  }

  // Load the example.
  function handleExample() {
    setLanguage("Python");
    setSourceCode(exampleCode);
    setErrorMessage("NameError: name 'pritn' is not defined");
    setCorrectedCode("");
    setDebugResult(null);
    setCopied(false);
    setActivityError("");
  }

  return (
    <div className="gt-page gt-app-theme min-h-screen text-[#241C0C]">
      <main className="mx-auto max-w-[1500px] p-5 md:p-8">

        {/* Page heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="mb-4">
              <BackToDashboard />
            </div>

            <div className="mb-2 flex items-center gap-2 text-sm text-[#8A6508]">
              <Sparkles size={16} />
              AI-powered debugging
            </div>

            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Debug Assistant
              <span className="text-[#8A6508]">.</span>
            </h1>

            <p className="mt-2 text-sm text-[#6B5F45]">
              Find errors, understand problems, and improve your code.
            </p>
          </div>

          <button
            onClick={handleExample}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#C9A227]/25 bg-white px-4 py-3 text-sm text-[#4A3F28] transition hover:border-[#C9A227]/50 hover:text-[#8A6508] disabled:opacity-50"
          >
            <Code2 size={17} />
            Load example
          </button>
        </div>

        {/* Language selector */}
        <section className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#C9A227]/25 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold">
              Programming language
            </h2>

            <p className="mt-1 text-xs text-[#7A6C4C]">
              Select the language of your source code.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={loading}
              className="w-full appearance-none rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] px-4 py-3 text-sm text-[#241C0C] outline-none focus:border-[#C9A227] disabled:opacity-50"
            >
              {languages.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <ChevronDown
              size={17}
              className="pointer-events-none absolute right-4 top-3.5 text-[#7A6C4C]"
            />
          </div>
        </section>

        {/* Source code and error input */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* Source code editor */}
          <div className="overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white">
            <div className="flex items-center justify-between border-b border-[#C9A227]/25 p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-[#C9A227]/10 p-2">
                  <FileCode2 size={19} className="text-[#8A6508]" />
                </div>

                <div>
                  <h2 className="text-sm font-semibold">
                    Source code
                  </h2>

                  <p className="mt-1 text-[10px] text-[#7A6C4C]">
                    Paste your problematic code
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-[#C9A227]/[0.08] px-3 py-1 text-[10px] text-[#6B5F45]">
                {language}
              </span>
            </div>

            <div className="flex items-center gap-2 border-b border-[#C9A227]/25 bg-[#FBF6EA] px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-400" />

              <span className="ml-3 text-xs text-[#6B5F45]">
                source.{getExtension(language)}
              </span>
            </div>

            <textarea
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              spellCheck={false}
              placeholder={"// Paste your code here...\n\n// CodePilot will help you analyze it."}
              disabled={loading}
              className="min-h-[380px] w-full resize-y bg-[#FFFEFA] p-5 font-mono text-xs leading-7 text-[#8A6508] outline-none placeholder:text-[#A39777] sm:text-sm disabled:opacity-70"
            />

            <div className="border-t border-[#C9A227]/25 px-4 py-3 text-[10px] text-[#7A6C4C]">
              {sourceCode
                ? `${sourceCode.split("\n").length} lines of code`
                : "No source code added"}
            </div>
          </div>

          {/* Error message panel */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white">
            <div className="flex items-center gap-3 border-b border-[#C9A227]/25 p-4">
              <div className="rounded-lg bg-red-400/10 p-2">
                <AlertTriangle size={19} className="text-red-700" />
              </div>

              <div>
                <h2 className="text-sm font-semibold">
                  Error details
                </h2>

                <p className="mt-1 text-[10px] text-[#7A6C4C]">
                  Optional: paste the error from your terminal
                </p>
              </div>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <label className="mb-3 text-sm font-medium">
                Error message
              </label>

              <textarea
                value={errorMessage}
                onChange={(e) => setErrorMessage(e.target.value)}
                placeholder={"Example:\nNameError: name 'pritn' is not defined\n\nLine 6"}
                disabled={loading}
                className="min-h-[190px] w-full resize-y rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4 font-mono text-xs leading-6 text-red-700 outline-none placeholder:text-[#A39777] focus:border-red-400/50 disabled:opacity-70"
              />

              <div className="mt-5 rounded-xl border border-[#C9A227]/15 bg-[#C9A227]/[0.05] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8A6508]">
                  <Lightbulb size={15} />
                  Helpful tip
                </div>

                <p className="mt-2 text-xs leading-5 text-[#6B5F45]">
                  Copy the complete error message from your terminal,
                  including the line number, for better debugging results.
                </p>
              </div>

              <button
                onClick={handleDebug}
                disabled={!sourceCode.trim() || loading}
                className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl gt-gold text-[#2A1E05] py-3.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? (
                  <>
                    <RefreshCw size={17} className="animate-spin" />
                    Analyzing code...
                  </>
                ) : (
                  <>
                    <Bug size={17} />
                    Debug Code
                    <Sparkles size={16} className="text-[#8A6508]" />
                  </>
                )}
              </button>

              {activityError && (
                <p
                  role="alert"
                  className="mt-3 text-center text-xs text-red-700"
                >
                  {activityError}
                </p>
              )}

              <p className="mt-3 text-center text-[10px] text-[#8C7D5A]">
                CodePilot AI debugging workspace
              </p>
            </div>
          </div>
        </section>

        {/* Debug results */}
        <section className="mt-6 overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A227]/25 p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#B8860B]/10 p-2.5">
                <ShieldCheck size={20} className="text-[#8A6508]" />
              </div>

              <div>
                <h2 className="font-semibold">
                  Debugging results
                </h2>

                <p className="mt-1 text-xs text-[#7A6C4C]">
                  Error analysis and suggested correction
                </p>
              </div>
            </div>

            {debugResult && (
              <span className="rounded-full bg-[#B8860B]/10 px-3 py-1.5 text-[10px] font-semibold text-[#8A6508]">
                Analysis complete
              </span>
            )}
          </div>

          {!debugResult ? (
            <div className="flex min-h-[240px] flex-col items-center justify-center px-5 py-12 text-center">
              <div className="gt-bob mb-4 rounded-2xl bg-[#C9A227]/[0.08] p-4">
                <Bug size={30} className="text-[#7A6C4C]" />
              </div>

              <h3 className="font-semibold">
                No analysis yet
              </h3>

              <p className="mt-2 max-w-md text-xs leading-6 text-[#7A6C4C]">
                Add your source code and click Debug Code.
                Your debugging analysis will appear here.
              </p>
            </div>
          ) : (
            <div className="gt-stagger space-y-5 p-5">

              {/* Analysis */}
              <div className="rounded-xl border border-red-400/15 bg-red-400/[0.04] p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-red-700">
                  <AlertTriangle size={16} />
                  {debugResult.type}
                </div>

                <h3 className="mt-3 text-lg font-bold">
                  {debugResult.title}
                </h3>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#6B5F45]">
                  {debugResult.explanation}
                </p>
              </div>

              {/* Suggested fix */}
              <div className="rounded-xl border border-[#C9A227]/15 bg-[#C9A227]/[0.04] p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8A6508]">
                  <Lightbulb size={16} />
                  Suggested fix
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#4A3F28]">
                  {debugResult.fix}
                </p>
              </div>

              {/* Corrected code */}
              <div className="overflow-hidden rounded-xl border border-[#C9A227]/25">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FBF6EA] p-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={17} className="text-[#8A6508]" />

                    <span className="text-sm font-semibold">
                      Suggested code
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={handleCopy}
                      disabled={!correctedCode}
                      className="flex items-center gap-1.5 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#6B5F45] hover:text-[#8A6508] disabled:opacity-40"
                    >
                      {copied ? (
                        <Check size={14} />
                      ) : (
                        <Copy size={14} />
                      )}

                      {copied ? "Copied" : "Copy"}
                    </button>

                    <button
                      onClick={handleDownload}
                      disabled={!correctedCode}
                      className="flex items-center gap-1.5 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#6B5F45] hover:text-[#8A6508] disabled:opacity-40"
                    >
                      <Download size={14} />
                      Download
                    </button>
                  </div>
                </div>

                <textarea
                  value={correctedCode}
                  onChange={(e) => setCorrectedCode(e.target.value)}
                  spellCheck={false}
                  className="min-h-[260px] w-full resize-y bg-[#FFFEFA] p-5 font-mono text-xs leading-7 text-[#8A6508] outline-none sm:text-sm"
                />
              </div>

              <p className="text-xs leading-5 text-[#7A6C4C]">
                Review the suggested changes and test your code in your
                development environment before using it.
              </p>
            </div>
          )}
        </section>

        {/* Footer actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C9A227]/25 bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#C9A227]/10 p-2">
              <Terminal size={17} className="text-[#8A6508]" />
            </div>

            <div>
              <p className="text-xs font-semibold">
                CodePilot Debug Assistant
              </p>

              <p className="mt-1 text-[10px] text-[#7A6C4C]">
                Analyze and improve your source code.
              </p>
            </div>
          </div>

          <button
            onClick={handleClear}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-[#C9A227]/25 px-4 py-2.5 text-xs text-[#6B5F45] transition hover:border-red-400/40 hover:text-red-700 disabled:opacity-40"
          >
            <Trash2 size={14} />
            Clear workspace
          </button>
        </div>
      </main>
    </div>
  );
}