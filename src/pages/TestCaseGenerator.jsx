import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api.js";
import {
  ArrowLeft,
  Code2,
  FlaskConical,
  Copy,
  Download,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import "../styles/ivory-theme.css";

function TestCaseGenerator() {
  const location = useLocation();
  const navigate = useNavigate();
  const [language, setLanguage] = useState(
    location.state?.language || "JavaScript"
  );
  const [code, setCode] = useState(location.state?.code || "");
  const [testCases, setTestCases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [failedTestDetails, setFailedTestDetails] = useState("");

  const loadExample = () => {
    setLanguage("JavaScript");
    setCode(`function addNumbers(a, b) {
  return a + b;
}`);
    setTestCases([]);
    setFailedTestDetails("");
    setError("");
  };

  const generateTests = async () => {
    if (!code.trim()) {
      setError("Please enter your code first.");
      return;
    }

    setLoading(true);
    setError("");
    setTestCases([]);

    try {
      const data = await apiRequest("/api/ai/test-cases", {
        method: "POST",
        body: JSON.stringify({ language, code }),
      });

      if (!data.success || !Array.isArray(data.testCases)) {
        throw new Error(data.message || "Unable to generate test cases.");
      }

      setTestCases(data.testCases);
    } catch (requestError) {
      setError(requestError.message || "Unable to generate test cases.");
    } finally {
      setLoading(false);
    }
  };

  const debugWithTestCases = () => {
    const testContext = testCases
      .map(
        (test, index) =>
          `Test ${index + 1} (${test.type})\nInput: ${test.input}\nExpected: ${test.expected}\nPurpose: ${test.description}`
      )
      .join("\n\n")
      .slice(0, 6000);

    navigate("/debug-assistant", {
      state: {
        code,
        language,
        errorMessage: [
          "Review this source code against the generated test cases below.",
          "These test cases have not been executed automatically.",
          failedTestDetails.trim()
            ? `Observed failure details: ${failedTestDetails.trim().slice(0, 2000)}`
            : "Identify likely edge-case failures and suggest a correction.",
          testContext,
        ].join("\n\n"),
      },
    });
  };

  const copyTests = async () => {
    const output = testCases
      .map(
        (test, index) =>
          `Test Case ${index + 1}\nType: ${test.type}\nInput: ${test.input}\nExpected Output: ${test.expected}\nDescription: ${test.description}`
      )
      .join("\n\n");

    await navigator.clipboard.writeText(output);
    alert("Test cases copied!");
  };

  const downloadTests = () => {
    const output = testCases
      .map(
        (test, index) =>
          `Test Case ${index + 1}\nType: ${test.type}\nInput: ${test.input}\nExpected Output: ${test.expected}\nDescription: ${test.description}`
      )
      .join("\n\n");

    const blob = new Blob([output], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "codepilot-test-cases.txt";
    link.click();

    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
    setCode("");
    setTestCases([]);
    setError("");
    setFailedTestDetails("");
  };

  const typeStyle = {
    "Normal Case": "bg-[#C9A227]/10 text-[#8A6508]",
    "Edge Case": "bg-orange-500/10 text-orange-700",
    "Invalid Case": "bg-red-500/10 text-red-700",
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
            <div className="rounded-lg gt-gold text-[#2A1E05] p-2">
              <Code2 size={20} />
            </div>
            <span className="text-xl font-bold">codepilot</span>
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
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm text-[#8A6508]">
            <Sparkles size={16} />
            Software Testing Tool
          </div>

          <h1 className="text-3xl font-bold md:text-4xl">
            Test Case Generator
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6B5F45]">
            Generate normal, edge, and invalid test cases to help
            check how your code handles different inputs.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold">
                <Code2 size={19} className="text-[#8A6508]" />
                Source Code
              </h2>

              <button
                onClick={loadExample}
                className="text-sm text-[#8A6508] hover:underline"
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
                setTestCases([]);
              }}
              className="mb-5 w-full rounded-lg border border-[#C9A227]/25 bg-[#FFFDF8] p-3 text-sm outline-none focus:border-[#C9A227]"
            >
              {[
                "JavaScript",
                "Python",
                "Java",
                "C",
                "C++",
                "TypeScript",
                "HTML",
                "CSS",
                "SQL",
              ].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <label className="mb-2 block text-sm text-[#6B5F45]">
              Enter your function or code
            </label>

            <textarea
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setTestCases([]);
                setFailedTestDetails("");
              }}
              placeholder="Paste your source code here..."
              spellCheck="false"
              className="min-h-[350px] w-full resize-y rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4 font-mono text-sm leading-6 text-[#3A2F17] outline-none focus:border-[#C9A227]"
            />

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={generateTests}
                disabled={!code.trim() || loading}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg gt-gold text-[#2A1E05] px-5 py-3 font-semibold transition disabled:opacity-50"
              >
                <FlaskConical size={18} />
                {loading ? "Generating..." : "Generate Test Cases"}
              </button>

              <button
                onClick={clearAll}
                disabled={loading}
                className="rounded-lg border border-[#C9A227]/25 p-3 text-[#4A3F28] hover:bg-[#C9A227]/[0.08]"
                title="Clear"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold">
                <FlaskConical size={19} className="text-[#8A6508]" />
                Generated Test Cases
              </h2>

              {testCases.length > 0 && (
                <div className="flex gap-3">
                  <button
                    onClick={copyTests}
                    className="text-sm text-[#6B5F45] hover:text-[#8A6508]"
                    title="Copy test cases"
                  >
                    <Copy size={17} />
                  </button>

                  <button
                    onClick={downloadTests}
                    className="text-sm text-[#6B5F45] hover:text-[#8A6508]"
                    title="Download test cases"
                  >
                    <Download size={17} />
                  </button>
                </div>
              )}
            </div>

            {testCases.length === 0 && !loading && (
              <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
                <div className="gt-bob mb-5 rounded-2xl border border-[#C9A227]/25 bg-[#C9A227]/[0.08] p-5">
                  <FlaskConical size={35} className="text-[#8A6508]" />
                </div>

                <h3 className="mb-2 text-lg font-semibold">
                  No test cases yet
                </h3>

                <p className="max-w-xs text-sm leading-6 text-[#7A6C4C]">
                  Enter your code and generate test cases to see the results here.
                </p>
              </div>
            )}

            {loading && (
              <div className="flex min-h-[420px] flex-col items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C9A227]/25 border-t-[#C9A227]" />
                <p className="mt-5 text-sm text-[#6B5F45]">
                  Generating test cases...
                </p>
              </div>
            )}

            {testCases.length > 0 && (
              <div className="gt-stagger space-y-4">
                <div className="gt-stagger flex items-center justify-between rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4">
                  <div>
                    <p className="text-sm text-[#6B5F45]">Total test cases</p>
                    <p className="mt-1 text-2xl font-bold">
                      {testCases.length}
                    </p>
                  </div>

                  <CheckCircle2 size={28} className="text-[#8A6508]" />
                </div>

                {testCases.map((test, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">
                        Test Case {index + 1}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${typeStyle[test.type]}`}
                      >
                        {test.type}
                      </span>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="mb-1 text-[#7A6C4C]">Input</p>
                        <code className="block break-all rounded-lg bg-[#C9A227]/[0.08] p-3 text-[#5C4304]">
                          {test.input}
                        </code>
                      </div>

                      <div>
                        <p className="mb-1 text-[#7A6C4C]">Expected output</p>
                        <code className="block break-all rounded-lg bg-[#C9A227]/[0.08] p-3 text-[#8A6508]">
                          {test.expected}
                        </code>
                      </div>

                      <p className="leading-6 text-[#6B5F45]">
                        {test.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {testCases.length > 0 && (
          <section className="mt-6 rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <label
              htmlFor="failed-test-details"
              className="mb-2 block text-sm font-semibold"
            >
              Observed test failure (optional)
            </label>
            <p className="mb-3 text-xs leading-5 text-[#7A6C4C]">
              Test cases are suggestions, not automatically executed. Add the
              actual output or error if you ran a test and it failed.
            </p>
            <textarea
              id="failed-test-details"
              value={failedTestDetails}
              onChange={(event) => setFailedTestDetails(event.target.value)}
              maxLength={2000}
              placeholder="Expected output was 5, but the program returned 15..."
              className="min-h-24 w-full rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-3 text-sm text-[#3A2F17] outline-none focus:border-[#C9A227]"
            />
            <button
              onClick={debugWithTestCases}
              className="mt-4 flex items-center justify-center gap-2 rounded-lg gt-gold text-[#2A1E05] px-5 py-3 text-sm font-semibold transition"
            >
              <Sparkles size={17} />
              Debug code with AI
            </button>
          </section>
        )}

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
          <AlertCircle size={19} className="mt-0.5 shrink-0 text-amber-700" />
          <p className="text-sm leading-6 text-[#6B5F45]">
            Test cases are generated by AI and are not run automatically.
            Review them, execute them in your environment, then send any
            observed failures to the Debug Assistant.
          </p>
        </div>
      </main>
    </div>
  );
}

export default TestCaseGenerator;