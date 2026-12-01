import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Code2,
  Sparkles,
  Copy,
  Download,
  Trash2,
  RefreshCw,
  Check,
  Terminal,
  ChevronDown,
  WandSparkles,
  FileCode2,
  Clock3,
  Zap,
  Brain,
  AlertCircle,
  BookOpen,
  FlaskConical,
} from "lucide-react";

import BackToDashboard from "../components/BackToDashboard.jsx";
import { apiRequest } from "../utils/api.js";
import "../styles/ivory-theme.css";

// ==========================================
// PROGRAMMING LANGUAGES
// ==========================================

const languages = [
  "JavaScript",
  "Python",
  "Java",
  "C",
  "C++",
  "TypeScript",
  "HTML",
  "CSS",
  "SQL",
];

// ==========================================
// FILE EXTENSIONS
// ==========================================

const extensions = {
  JavaScript: "js",
  Python: "py",
  Java: "java",
  C: "c",
  "C++": "cpp",
  TypeScript: "ts",
  HTML: "html",
  CSS: "css",
  SQL: "sql",
};

// ==========================================
// EXAMPLE PROMPTS
// ==========================================

const examples = [
  "Create a calculator using functions",
  "Write a program to check prime numbers",
  "Create a student management system",
];

// ==========================================
// EXTRACT CODE AND EXPLANATION
// FROM GEMINI RESPONSE
// ==========================================

function extractGeneratedContent(result) {
  const response = String(result || "").trim();

  if (!response) {
    throw new Error("Gemini returned an empty response.");
  }

  // Find the first Markdown code block.
  const codeMatch = response.match(
    /```[a-zA-Z0-9_+#.-]*[ \t]*\r?\n([\s\S]*?)```/
  );

  // Extract code separately from explanation.
  const generatedCode = codeMatch
    ? codeMatch[1].trim()
    : response;

  // Extract explanation section.
  const explanationMatch = response.match(
    /(?:^|\n)#{1,3}\s*Explanation\s*\n([\s\S]*?)(?=\n#{1,3}\s*Complexity\b|$)/i
  );

  // Extract complexity section, when available.
  const complexityMatch = response.match(
    /(?:^|\n)#{1,3}\s*Complexity\s*\n([\s\S]*?)$/i
  );

  const explanationParts = [];

  if (explanationMatch?.[1]) {
    explanationParts.push(explanationMatch[1].trim());
  }

  if (complexityMatch?.[1]) {
    explanationParts.push(
      "Complexity\n" + complexityMatch[1].trim()
    );
  }

  return {
    code: generatedCode,
    explanation: explanationParts.join("\n\n"),
  };
}

// ==========================================
// MAIN CODE GENERATOR
// ==========================================

export default function CodeGenerator() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState("JavaScript");
  const [prompt, setPrompt] = useState("");

  // Generated content
  const [code, setCode] = useState("");
  const [explanation, setExplanation] = useState("");
  const [model, setModel] = useState("");

  // Status
  const [generated, setGenerated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Error messages
  const [generationError, setGenerationError] = useState("");
  const [activityError, setActivityError] = useState("");

  // ==========================================
  // RECORD CODE GENERATION ACTIVITY
  // ==========================================

  async function recordGenerationActivity(selectedLanguage) {
    try {
      await apiRequest("/api/activities", {
        method: "POST",
        body: JSON.stringify({
          action: "code_generated",
          title: "Code generated",
          description: `Generated ${selectedLanguage} code using Gemini AI Code Generator.`,
        }),
      });

      setActivityError("");
    } catch (error) {
      console.error("Activity recording failed:", error);

      setActivityError(
        "Code was generated, but activity could not be saved."
      );
    }
  }

  // ==========================================
  // GENERATE CODE USING GEMINI AI
  // ==========================================

  async function handleGenerate() {
    if (!prompt.trim() || loading) {
      return;
    }

    setLoading(true);

    setGenerated(false);
    setCopied(false);

    setGenerationError("");
    setActivityError("");

    setCode("");
    setExplanation("");
    setModel("");

    try {
      // Send prompt to the backend.
      // The API key stays securely on the backend.

      const data = await apiRequest("/api/ai/generate", {
        method: "POST",

        body: JSON.stringify({
          prompt: prompt.trim(),
          language,
        }),
      });

      // Validate API response.

      if (!data.success || !data.result) {
        throw new Error(
          data.message || "Gemini could not generate code."
        );
      }

      // Extract code and explanation.

      const generatedContent = extractGeneratedContent(
        data.result
      );

      if (!generatedContent.code) {
        throw new Error(
          "Gemini returned an empty code result. Please try again."
        );
      }

      // Display generated code.

      setCode(generatedContent.code);

      setExplanation(generatedContent.explanation);

      setModel(data.model || "Gemini");

      setGenerated(true);

      // Record successful generation activity.
      // This also creates an automatic notification
      // through your existing backend activity controller.

      await recordGenerationActivity(language);

    } catch (error) {
      console.error("Gemini code generation error:", error);

      setGenerationError(
        error.message ||
          "Unable to generate code. Please try again."
      );

      setGenerated(false);

    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // COPY GENERATED CODE
  // ==========================================

  async function handleCopy() {
    if (!code) {
      return;
    }

    try {
      await navigator.clipboard.writeText(code);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);

    } catch (error) {
      console.error("Copy failed:", error);

      setCopied(false);

      setGenerationError(
        "Unable to copy code. Check your browser clipboard permissions."
      );
    }
  }

  // ==========================================
  // DOWNLOAD GENERATED CODE
  // ==========================================

  function handleDownload() {
    if (!code) {
      return;
    }

    try {
      const blob = new Blob([code], {
        type: "text/plain;charset=utf-8",
      });

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download = `codepilot-output.${extensions[language] || "txt"}`;

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

    } catch (error) {
      console.error("Download failed:", error);

      setGenerationError(
        "Unable to download the generated code."
      );
    }
  }

  // ==========================================
  // CLEAR EDITOR
  // ==========================================

  function handleClear() {
    setPrompt("");
    setCode("");
    setExplanation("");
    setModel("");

    setGenerated(false);
    setCopied(false);

    setGenerationError("");
    setActivityError("");
  }

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="gt-page gt-app-theme min-h-screen text-[#241C0C]">

      <main className="mx-auto max-w-[1500px] p-5 md:p-8">

        {/* ================================== */}
        {/* PAGE HEADING */}
        {/* ================================== */}

        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">

          <div>
            <div className="mb-4">
              <BackToDashboard />
            </div>

            <div className="mb-2 flex items-center gap-2 text-sm text-[#8A6508]">
              <Sparkles size={16} />
              AI-powered development
            </div>

            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              AI Code Generator
              <span className="text-[#8A6508]">.</span>
            </h1>

            <p className="mt-2 text-sm text-[#6B5F45]">
              Describe your idea and turn it into code.
            </p>
          </div>

          {/* GEMINI CONNECTION STATUS */}

          <div className="flex items-center gap-2 rounded-xl border border-[#B8860B]/20 bg-white px-4 py-2.5 text-xs text-[#4A3F28]">

            <span className="h-2 w-2 rounded-full bg-[#B8860B]" />

            Gemini AI connected

          </div>
        </div>

        {/* ================================== */}
        {/* MAIN WORKSPACE */}
        {/* ================================== */}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[0.9fr_1.1fr]">

          {/* ================================== */}
          {/* PROMPT PANEL */}
          {/* ================================== */}

          <section className="overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white">

            {/* PANEL HEADING */}

            <div className="flex items-center gap-3 border-b border-[#C9A227]/25 p-5">

              <div className="rounded-xl bg-[#C9A227]/15 p-2.5">
                <WandSparkles
                  size={20}
                  className="text-[#8A6508]"
                />
              </div>

              <div>
                <h2 className="font-semibold">
                  Describe your idea
                </h2>

                <p className="mt-1 text-xs text-[#7A6C4C]">
                  Tell CodePilot what you want to build
                </p>
              </div>

            </div>

            <div className="gt-stagger space-y-6 p-5">

              {/* LANGUAGE SELECTION */}

              <div>
                <label className="mb-3 block text-sm font-medium">
                  Programming language
                </label>

                <div className="relative">

                  <select
                    value={language}
                    onChange={(event) => {
                      setLanguage(event.target.value);
                    }}
                    className="w-full appearance-none rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] px-4 py-3 text-sm text-[#241C0C] outline-none focus:border-[#C9A227]"
                  >
                    {languages.map((item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={17}
                    className="pointer-events-none absolute right-4 top-3.5 text-[#7A6C4C]"
                  />

                </div>
              </div>

              {/* PROMPT INPUT */}

              <div>

                <div className="mb-3 flex items-center justify-between">

                  <label className="text-sm font-medium">
                    Your prompt
                  </label>

                  <span className="text-[10px] text-[#7A6C4C]">
                    {prompt.length}/2000
                  </span>

                </div>

                <textarea
                  value={prompt}
                  onChange={(event) =>
                    setPrompt(event.target.value.slice(0, 2000))
                  }
                  placeholder="Example: Create a student management system with add, update, delete and search functionality..."
                  rows={9}
                  className="w-full resize-y rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4 text-sm leading-7 text-[#241C0C] outline-none placeholder:text-[#A39777] focus:border-[#C9A227]"
                />

              </div>

              {/* EXAMPLE PROMPTS */}

              <div>

                <p className="mb-3 text-xs font-semibold text-[#6B5F45]">
                  TRY AN EXAMPLE
                </p>

                <div className="flex flex-wrap gap-2">

                  {examples.map((example) => (

                    <button
                      key={example}
                      type="button"
                      onClick={() => setPrompt(example)}
                      className="rounded-lg border border-[#C9A227]/25 bg-[#C9A227]/[0.08] px-3 py-2 text-left text-[11px] text-[#6B5F45] transition hover:border-[#C9A227]/50 hover:text-[#8A6508]"
                    >
                      {example}
                    </button>

                  ))}

                </div>
              </div>

              {/* GENERATE BUTTON */}

              <button
                onClick={handleGenerate}
                disabled={!prompt.trim() || loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl gt-gold text-[#2A1E05] py-3.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
              >

                {loading ? (
                  <>
                    <RefreshCw
                      size={17}
                      className="animate-spin"
                    />

                    Gemini is generating code...
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />

                    Generate Code

                    <Zap
                      size={16}
                      className="text-[#8A6508]"
                    />
                  </>
                )}

              </button>

              {/* GENERATION ERROR */}

              {generationError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-xs leading-5 text-red-700"
                >
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                  />

                  <p>{generationError}</p>
                </div>
              )}

              {/* ACTIVITY ERROR */}

              {activityError && (
                <p
                  role="status"
                  className="text-center text-xs text-orange-700"
                >
                  {activityError}
                </p>
              )}

              {/* MODEL INFORMATION */}

              <div className="flex items-center justify-center gap-2 text-[10px] text-[#8C7D5A]">

                <Brain size={13} />

                Powered by Google Gemini AI

              </div>

            </div>
          </section>

          {/* ================================== */}
          {/* CODE EDITOR PANEL */}
          {/* ================================== */}

          <section className="flex min-h-[600px] flex-col overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white">

            {/* EDITOR HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A227]/25 p-4">

              <div className="flex items-center gap-3">

                <div className="rounded-lg bg-[#B8860B]/10 p-2">
                  <FileCode2
                    size={19}
                    className="text-[#8A6508]"
                  />
                </div>

                <div>
                  <h2 className="text-sm font-semibold">
                    Generated code
                  </h2>

                  <p className="mt-1 text-[10px] text-[#7A6C4C]">
                    {language} · Editor
                  </p>
                </div>

              </div>

              {/* COPY AND DOWNLOAD */}

              <div className="flex flex-wrap items-center gap-2">

                <button
                  onClick={() =>
                    navigate("/code-explainer", {
                      state: { code, language },
                    })
                  }
                  disabled={!code}
                  className="flex items-center gap-1.5 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#6B5F45] transition hover:text-[#8A6508] disabled:opacity-30"
                >
                  <BookOpen size={14} />
                  Explain
                </button>

                <button
                  onClick={() =>
                    navigate("/test-case-generator", {
                      state: { code, language },
                    })
                  }
                  disabled={!code}
                  className="flex items-center gap-1.5 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#6B5F45] transition hover:text-[#8A6508] disabled:opacity-30"
                >
                  <FlaskConical size={14} />
                  Generate tests
                </button>

                <button
                  onClick={handleCopy}
                  disabled={!code}
                  className="flex items-center gap-1.5 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#6B5F45] transition hover:text-[#8A6508] disabled:opacity-30"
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
                  disabled={!code}
                  className="flex items-center gap-1.5 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#6B5F45] transition hover:text-[#8A6508] disabled:opacity-30"
                >
                  <Download size={14} />

                  Download

                </button>

              </div>
            </div>

            {/* FILE HEADER */}

            <div className="flex items-center justify-between border-b border-[#C9A227]/25 bg-[#FBF6EA] px-4 py-3">

              <div className="flex items-center gap-2">

                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-400" />

                <span className="ml-3 text-xs text-[#6B5F45]">
                  {`main.${extensions[language] || "txt"}`}
                </span>

              </div>

              <div className="flex items-center gap-1.5 text-[10px] text-[#7A6C4C]">

                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    generated
                      ? "bg-[#B8860B]"
                      : loading
                        ? "bg-yellow-400"
                        : "bg-gray-500"
                  }`}
                />

                {loading
                  ? "Generating"
                  : generated
                    ? "Generated"
                    : "Ready"}

              </div>
            </div>

            {/* CODE EDITOR */}

            <div className="flex flex-1 bg-[#FFFEFA]">

              {/* LINE NUMBERS */}

              <div className="hidden select-none flex-col gap-2 border-r border-[#C9A227]/25 px-4 py-5 text-right font-mono text-xs text-[#BCAA78] sm:flex">

                {Array.from(
                  {
                    length: Math.max(code.split("\n").length, 15),
                  },
                  (_, index) => (
                    <span key={index}>
                      {index + 1}
                    </span>
                  )
                )}

              </div>

              {/* EDITABLE CODE */}

              <textarea
                value={code}
                onChange={(event) => setCode(event.target.value)}
                spellCheck={false}
                placeholder={
                  "// Your Gemini-generated code will appear here...\n\n// 1. Describe your idea\n// 2. Select a programming language\n// 3. Click Generate Code"
                }
                className="min-h-[480px] w-full resize-none bg-transparent p-5 font-mono text-xs leading-7 text-[#8A6508] outline-none placeholder:text-[#A39777] sm:text-sm"
              />

            </div>

            {/* EDITOR FOOTER */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#C9A227]/25 bg-[#FBF6EA] px-4 py-3">

              <div className="flex items-center gap-2 text-[10px] text-[#7A6C4C]">
                <Terminal size={14} />

                {code
                  ? `${code.split("\n").length} lines`
                  : "No code generated"}

              </div>

              <div className="flex items-center gap-3">

                <button
                  onClick={handleClear}
                  disabled={loading}
                  className="flex items-center gap-1.5 text-xs text-[#7A6C4C] hover:text-[#8A6508] disabled:opacity-30"
                >
                  <Trash2 size={14} />

                  Clear

                </button>

                <button
                  onClick={handleGenerate}
                  disabled={!prompt.trim() || loading}
                  className="flex items-center gap-1.5 text-xs text-[#8A6508] hover:text-[#8A6508] disabled:opacity-30"
                >
                  <RefreshCw size={13} />

                  Regenerate

                </button>

              </div>
            </div>
          </section>
        </div>

        {/* ================================== */}
        {/* AI EXPLANATION PANEL */}
        {/* ================================== */}

        {generated && explanation && (
          <section className="mt-5 overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white">

            <div className="flex items-center gap-3 border-b border-[#C9A227]/25 p-5">

              <div className="rounded-xl bg-[#B8860B]/10 p-2.5">
                <BookOpen
                  size={19}
                  className="text-[#9A5B13]"
                />
              </div>

              <div>
                <h2 className="font-semibold">
                  AI Code Explanation
                </h2>

                <p className="mt-1 text-xs text-[#7A6C4C]">
                  Understand how your generated code works.
                </p>
              </div>

            </div>

            <div className="whitespace-pre-wrap p-5 text-sm leading-7 text-[#4A3F28]">
              {explanation}
            </div>

          </section>
        )}

        {/* ================================== */}
        {/* MODEL INFORMATION */}
        {/* ================================== */}

        {generated && model && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B8860B]/10 bg-white px-5 py-4">

            <div className="flex items-center gap-3">

              <div className="rounded-lg bg-[#C9A227]/10 p-2">
                <Brain
                  size={17}
                  className="text-[#8A6508]"
                />
              </div>

              <div>
                <p className="text-xs font-semibold">
                  Generated by Gemini AI
                </p>

                <p className="mt-1 text-[10px] text-[#7A6C4C]">
                  Model: {model}
                </p>
              </div>

            </div>

            <span className="rounded-full border border-[#B8860B]/20 bg-[#B8860B]/5 px-3 py-1.5 text-[10px] text-[#8A6508]">
              AI generation complete
            </span>

          </div>
        )}

        {/* ================================== */}
        {/* BOTTOM INFORMATION */}
        {/* ================================== */}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C9A227]/25 bg-white px-5 py-4">

          <div className="flex items-center gap-3">

            <div className="rounded-lg bg-[#C9A227]/10 p-2">
              <Clock3
                size={17}
                className="text-[#8A6508]"
              />
            </div>

            <div>
              <p className="text-xs font-semibold">
                Your coding assistant
              </p>

              <p className="mt-1 text-[10px] text-[#7A6C4C]">
                Generate, edit, copy and download your code.
              </p>
            </div>

          </div>

          <span className="rounded-full border border-[#B8860B]/20 bg-[#B8860B]/5 px-3 py-1.5 text-[10px] text-[#8A6508]">
            Gemini AI powered
          </span>

        </div>

      </main>
    </div>
  );
}