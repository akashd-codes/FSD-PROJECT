import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { apiRequest } from "../utils/api.js";
import BackToDashboard from "../components/BackToDashboard.jsx";
import {
  BookOpen,
  Sparkles,
  Code2,
  ChevronDown,
  Copy,
  Download,
  Trash2,
  RefreshCw,
  Check,
  Lightbulb,
  FileCode2,
  Terminal,
  GraduationCap,
  ListChecks,
  Brain,
  Volume2,
  Pause,
  Play,
  Square,
  LoaderCircle,
} from "lucide-react";
import "../styles/ivory-theme.css";

const languages = [
  "Java",
  "Python",
  "JavaScript",
  "C",
  "C++",
  "TypeScript",
  "HTML",
  "CSS",
  "SQL",
];

const levels = ["Beginner", "Intermediate", "Advanced"];

const speechLanguages = [
  { value: "en", label: "English" },
  { value: "hi", label: "Hindi" },
  { value: "kn", label: "Kannada" },
  { value: "ta", label: "Tamil" },
  { value: "te", label: "Telugu" },
];

const speechVoices = [
  { value: "Kore", label: "Kore", style: "Firm" },
  { value: "Puck", label: "Puck", style: "Upbeat" },
  { value: "Charon", label: "Charon", style: "Informative" },
  { value: "Aoede", label: "Aoede", style: "Breezy" },
  { value: "Zephyr", label: "Zephyr", style: "Bright" },
];

const exampleCode = `public class Main {
    public static void main(String[] args) {
        int a = 10;
        int b = 20;

        int sum = a + b;

        System.out.println("Sum = " + sum);
    }
}`;

function splitSpeechText(text, maxLength = 1200) {
  const chunks = [];
  let remaining = text.trim();

  while (remaining.length > maxLength) {
    let splitAt = remaining.lastIndexOf(" ", maxLength);

    if (splitAt <= 0) splitAt = maxLength;

    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }

  if (remaining) chunks.push(remaining);
  return chunks;
}

export default function CodeExplainer() {
  const location = useLocation();
  const savedExplanation = location.state?.savedExplanation;
  const initialLanguage =
    location.state?.language || savedExplanation?.language;
  const [language, setLanguage] = useState(
    languages.includes(initialLanguage)
      ? initialLanguage
      : "Java"
  );
  const [level, setLevel] = useState(
    savedExplanation?.level || "Beginner"
  );
  const [sourceCode, setSourceCode] = useState(
    location.state?.code || savedExplanation?.code || ""
  );
  const [result, setResult] = useState(
    savedExplanation?.explanation || null
  );
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [activityError, setActivityError] = useState("");
  const [speechStatus, setSpeechStatus] = useState("idle");
  const [speechPreparing, setSpeechPreparing] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const [speechLanguage, setSpeechLanguage] = useState("en");
  const [selectedVoice, setSelectedVoice] = useState("Kore");
  const [speechRate, setSpeechRate] = useState(1);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(
    location.state?.projectId || ""
  );
  const [projectError, setProjectError] = useState("");
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState("");
  const speechQueueRef = useRef([]);
  const speechIndexRef = useRef(0);
  const speechSessionRef = useRef(0);
  const audioContextRef = useRef(null);
  const audioSourceRef = useRef(null);
  const speechSettingsRef = useRef({
    selectedVoice: "Kore",
    speechRate: 1,
    speechLanguage: "en",
  });
  speechSettingsRef.current = { selectedVoice, speechRate, speechLanguage };

  useEffect(() => {
    let active = true;

    apiRequest("/api/projects")
      .then((data) => {
        if (!data.success || !Array.isArray(data.projects)) {
          throw new Error("Unable to load your projects.");
        }

        if (active) setProjects(data.projects);
      })
      .catch((projectLoadError) => {
        console.error("Could not load projects for explanation:", projectLoadError);
        if (active) {
          setProjectError("Projects could not be loaded. You can still save without a project.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  function getAudioContext() {
    const AudioContextConstructor =
      window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      throw new Error("Audio playback is not supported by this browser.");
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContextConstructor();
    }

    return audioContextRef.current;
  }

  function stopCurrentAudio() {
    const source = audioSourceRef.current;
    if (!source) return;

    source.onended = null;
    source.stop();
    source.disconnect();
    audioSourceRef.current = null;
  }

  useEffect(
    () => () => {
      speechSessionRef.current += 1;
      const source = audioSourceRef.current;
      if (source) {
        source.onended = null;
        source.stop();
        source.disconnect();
        audioSourceRef.current = null;
      }
      audioContextRef.current?.close().catch((audioError) => {
        console.error("Could not close speech audio context:", audioError);
      });
    },
    []
  );

  function stopSpeech() {
    speechSessionRef.current += 1;
    stopCurrentAudio();
    speechQueueRef.current = [];
    speechIndexRef.current = 0;
    setSpeechStatus("idle");
    setSpeechPreparing(false);
    setSpeechError("");
  }

  async function speakNextChunk(session) {
    if (session !== speechSessionRef.current) return;

    const text = speechQueueRef.current[speechIndexRef.current];
    if (!text) {
      setSpeechStatus("idle");
      setSpeechPreparing(false);
      return;
    }

    speechIndexRef.current += 1;
    setSpeechPreparing(true);

    try {
      const audioContext = getAudioContext();
      await audioContext.resume();

      const settings = speechSettingsRef.current;
      const data = await apiRequest("/api/ai/speech", {
        method: "POST",
        body: JSON.stringify({
          text,
          language: settings.speechLanguage,
          voice: settings.selectedVoice,
        }),
      });

      if (session !== speechSessionRef.current) return;
      if (!data.success || !data.audio) {
        throw new Error(data.message || "Speech audio was not returned.");
      }

      const audioBytes = Uint8Array.from(atob(data.audio), (character) =>
        character.charCodeAt(0)
      );
      const audioBuffer = await audioContext.decodeAudioData(audioBytes.buffer);
      if (session !== speechSessionRef.current) return;

      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.playbackRate.value = speechSettingsRef.current.speechRate;
      source.connect(audioContext.destination);
      audioSourceRef.current = source;
      setSpeechPreparing(false);

      source.onended = () => {
        if (audioSourceRef.current === source) {
          audioSourceRef.current = null;
          source.disconnect();
        }
        if (session === speechSessionRef.current) {
          speakNextChunk(session);
        }
      };

      source.start();
    } catch (requestError) {
      if (session !== speechSessionRef.current) return;

      console.error("Speech audio generation failed:", requestError);
      setSpeechStatus("idle");
      setSpeechPreparing(false);
      setSpeechError(
        requestError.message || "Unable to generate speech audio."
      );
    }
  }

  function handleSpeak() {
    if (!result) return;

    stopSpeech();
    speechQueueRef.current = [
      `Code summary. ${result.summary}`,
      `Purpose. ${result.purpose}`,
      ...result.lineExplanations.map(
        (item) => `Line ${item.line}. ${item.explanation}`
      ),
      `Important concepts. ${result.concepts.join(". ")}`,
    ].flatMap((section) => splitSpeechText(section));
    speechIndexRef.current = 0;

    const session = speechSessionRef.current;
    setSpeechStatus("speaking");
    speakNextChunk(session);
  }

  function restartCurrentSpeech() {
    if (speechStatus === "idle" || speechQueueRef.current.length === 0) return;

    const wasPaused = speechStatus === "paused";
    const currentChunkIndex = Math.max(0, speechIndexRef.current - 1);
    speechSessionRef.current += 1;
    const session = speechSessionRef.current;

    stopCurrentAudio();
    speechIndexRef.current = currentChunkIndex;

    if (wasPaused) {
      setSpeechStatus("paused");
      setSpeechPreparing(false);
      return;
    }

    setSpeechStatus("speaking");
    speakNextChunk(session);
  }

  function handleVoiceChange(event) {
    const nextVoice = event.target.value;
    speechSettingsRef.current = {
      ...speechSettingsRef.current,
      selectedVoice: nextVoice,
    };
    setSelectedVoice(nextVoice);
    setSpeechError("");
    restartCurrentSpeech();
  }

  function handleSpeechLanguageChange(event) {
    const nextLanguage = event.target.value;
    speechSettingsRef.current = {
      ...speechSettingsRef.current,
      speechLanguage: nextLanguage,
    };
    setSpeechLanguage(nextLanguage);
    setSpeechError("");
    restartCurrentSpeech();
  }

  function handleSpeechRateChange(event) {
    const nextSpeechRate = Number(event.target.value);
    speechSettingsRef.current = {
      ...speechSettingsRef.current,
      speechRate: nextSpeechRate,
    };
    setSpeechRate(nextSpeechRate);
    if (audioSourceRef.current) {
      audioSourceRef.current.playbackRate.value = nextSpeechRate;
    }
  }

  function handlePauseResume() {
    if (speechStatus === "speaking") {
      audioContextRef.current?.suspend()
        .then(() => setSpeechStatus("paused"))
        .catch((audioError) => {
          console.error("Could not pause speech audio:", audioError);
          setSpeechError("Unable to pause the speech audio.");
        });
    } else if (speechStatus === "paused") {
      const session = speechSessionRef.current;
      setSpeechStatus("speaking");

      if (audioSourceRef.current) {
        audioContextRef.current?.resume().catch((audioError) => {
          console.error("Could not resume speech audio:", audioError);
          setSpeechError("Unable to resume the speech audio.");
        });
      } else {
        speakNextChunk(session);
      }
    }
  }

  function invalidateExplanation() {
    stopSpeech();
    setResult(null);
    setQuizQuestions([]);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizError("");
  }

  // Explain code using the backend AI API.
  async function handleExplain() {
    if (!sourceCode.trim() || loading) return;

    stopSpeech();
    setLoading(true);
    setResult(null);
    setError("");
    setActivityError("");
    setCopied(false);
    setQuizQuestions([]);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizError("");

    try {
      const data = await apiRequest("/api/ai/explain", {
        method: "POST",
        body: JSON.stringify({
          language,
          level,
          code: sourceCode,
        }),
      });

      if (!data.success || !data.result) {
        throw new Error(
          data.message || "Unable to explain the code."
        );
      }

      const explanation = data.result;

      // Validate the response before displaying it.
      if (
        typeof explanation.summary !== "string" ||
        typeof explanation.purpose !== "string" ||
        !Array.isArray(explanation.concepts) ||
        !Array.isArray(explanation.lineExplanations)
      ) {
        throw new Error(
          "The explanation response is incomplete. Please try again."
        );
      }

      setResult({
        summary: explanation.summary,
        purpose: explanation.purpose,
        concepts: explanation.concepts,
        lineExplanations: explanation.lineExplanations,
      });

      // Save activity after successful explanation.
      try {
        await apiRequest("/api/activities", {
          method: "POST",
          body: JSON.stringify({
            action: "code_explained",
            title: "Code explained",
            description: `Explained ${language} code at ${level} level.`,
            project: selectedProjectId || null,
            details: {
              language,
              level,
              code: sourceCode,
              explanation: {
                summary: explanation.summary,
                purpose: explanation.purpose,
                concepts: explanation.concepts,
                lineExplanations: explanation.lineExplanations,
              },
            },
          }),
        });
      } catch (activityError) {
        console.error(
          "Could not save Code Explainer activity:",
          activityError
        );

        setActivityError(
          "Explanation completed, but activity could not be saved."
        );
      }
    } catch (err) {
      console.error("Code explanation error:", err);

      setError(
        err.message || "Something went wrong while explaining your code."
      );
    } finally {
      setLoading(false);
    }
  }

  // Load example code.
  function handleLoadExample() {
    stopSpeech();
    setLanguage("Java");
    setLevel("Beginner");
    setSourceCode(exampleCode);
    setResult(null);
    setError("");
    setActivityError("");
    setCopied(false);
    setQuizQuestions([]);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizError("");
  }

  // Clear workspace.
  function handleClear() {
    stopSpeech();
    setSourceCode("");
    setResult(null);
    setError("");
    setActivityError("");
    setCopied(false);
    setQuizQuestions([]);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizError("");
  }

  async function handleGenerateQuiz() {
    if (!result || quizLoading) return;

    const quizContext = [
      result.summary,
      result.purpose,
      ...result.concepts,
      ...result.lineExplanations.map((item) => item.explanation),
    ]
      .join("\n")
      .slice(0, 20000);

    setQuizLoading(true);
    setQuizError("");
    setQuizQuestions([]);
    setQuizAnswers({});
    setQuizSubmitted(false);

    try {
      const data = await apiRequest("/api/ai/quiz", {
        method: "POST",
        body: JSON.stringify({
          explanation: quizContext,
        }),
      });

      if (!data.success || !Array.isArray(data.questions)) {
        throw new Error(data.message || "Unable to generate a quiz.");
      }

      setQuizQuestions(data.questions);
    } catch (quizRequestError) {
      setQuizError(
        quizRequestError.message || "Unable to generate a quiz."
      );
    } finally {
      setQuizLoading(false);
    }
  }

  // Copy explanation.
  async function handleCopy() {
    if (!result) return;

    const text = [
      "CODE SUMMARY",
      result.summary,
      "",
      "PURPOSE",
      result.purpose,
      "",
      "LINE-BY-LINE EXPLANATION",
      ...result.lineExplanations.map(
        (item) =>
          `Line ${item.line}: ${item.code}\n${item.explanation}`
      ),
      "",
      "IMPORTANT CONCEPTS",
      ...result.concepts.map((item) => `- ${item}`),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
      setError("Unable to copy the explanation.");
    }
  }

  // Download explanation.
  function handleDownload() {
    if (!result) return;

    const content = [
      "CODEPILOT - CODE EXPLANATION",
      "",
      `Language: ${language}`,
      `Explanation level: ${level}`,
      "",
      "SUMMARY",
      result.summary,
      "",
      "PURPOSE",
      result.purpose,
      "",
      "LINE-BY-LINE EXPLANATION",
      ...result.lineExplanations.map(
        (item) =>
          `Line ${item.line}: ${item.code}\n${item.explanation}\n`
      ),
      "IMPORTANT CONCEPTS",
      ...result.concepts.map((item) => `- ${item}`),
    ].join("\n");

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "codepilot-explanation.txt";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="gt-page gt-app-theme min-h-screen text-[#241C0C]">
      <main className="mx-auto max-w-[1500px] p-5 md:p-8">

        {/* Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="mb-4">
              <BackToDashboard />
            </div>

            <div className="mb-2 flex items-center gap-2 text-sm text-[#8A6508]">
              <Sparkles size={16} />
              AI-powered learning assistant
            </div>

            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Code Explainer
              <span className="text-[#8A6508]">.</span>
            </h1>

            <p className="mt-2 text-sm text-[#6B5F45]">
              Understand code, concepts, and programming logic step by step.
            </p>
          </div>

          <button
            onClick={handleLoadExample}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#C9A227]/25 bg-white px-4 py-3 text-sm text-[#4A3F28] transition hover:border-[#C9A227]/50 hover:text-[#8A6508] disabled:opacity-50"
          >
            <Code2 size={17} />
            Load example
          </button>
        </div>

        {/* Configuration */}
        <section className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-3">

          {/* Language */}
          <div className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <label className="mb-3 block text-sm font-semibold">
              Programming language
            </label>

            <div className="relative">
              <select
                value={language}
                onChange={(e) => {
                  invalidateExplanation();
                  setLanguage(e.target.value);
                }}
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
          </div>

          {/* Explanation level */}
          <div className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <label className="mb-3 block text-sm font-semibold">
              Explanation level
            </label>

            <div className="grid grid-cols-3 gap-2">
              {levels.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    invalidateExplanation();
                    setLevel(item);
                  }}
                  disabled={loading}
                  className={`rounded-xl border px-2 py-3 text-xs font-medium transition disabled:opacity-50 ${
                    level === item
                      ? "border-[#C9A227] bg-[#C9A227]/15 text-[#241C0C]"
                      : "border-[#C9A227]/25 bg-[#FFFDF8] text-[#6B5F45] hover:text-[#8A6508]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#C9A227]/25 bg-white p-5">
            <label
              htmlFor="explanation-project"
              className="mb-3 block text-sm font-semibold"
            >
              Save to project
            </label>
            <select
              id="explanation-project"
              value={selectedProjectId}
              onChange={(event) => setSelectedProjectId(event.target.value)}
              disabled={loading}
              className="w-full rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] px-4 py-3 text-sm text-[#241C0C] outline-none focus:border-[#C9A227] disabled:opacity-50"
            >
              <option value="">No project</option>
              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>
            <p className="mt-2 text-xs text-[#7A6C4C]">
              Explanations are saved to History automatically.
            </p>
            {projectError && (
              <p className="mt-2 text-xs text-amber-700">{projectError}</p>
            )}
          </div>
        </section>

        {/* Code input */}
        <section className="overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A227]/25 p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#C9A227]/15 p-2.5">
                <FileCode2 size={20} className="text-[#8A6508]" />
              </div>

              <div>
                <h2 className="font-semibold">Your source code</h2>

                <p className="mt-1 text-xs text-[#7A6C4C]">
                  Paste the code you want to understand.
                </p>
              </div>
            </div>

            <span className="rounded-full bg-[#C9A227]/[0.08] px-3 py-1.5 text-[10px] text-[#6B5F45]">
              {language}
            </span>
          </div>

          <div className="flex items-center gap-2 border-b border-[#C9A227]/25 bg-[#FBF6EA] px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-400" />

            <span className="ml-3 text-xs text-[#6B5F45]">
              source code editor
            </span>
          </div>

          <textarea
            value={sourceCode}
            onChange={(e) => {
              invalidateExplanation();
              setSourceCode(e.target.value);
            }}
            spellCheck={false}
            disabled={loading}
            placeholder={"// Paste your code here...\n\n// Select an explanation level\n// Click Explain Code"}
            className="min-h-[350px] w-full resize-y bg-[#FFFEFA] p-5 font-mono text-xs leading-7 text-[#8A6508] outline-none placeholder:text-[#A39777] sm:text-sm disabled:opacity-70"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#C9A227]/25 p-4">
            <span className="text-[10px] text-[#7A6C4C]">
              {sourceCode
                ? `${sourceCode.split("\n").length} lines`
                : "No code added"}
            </span>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleClear}
                disabled={loading}
                className="flex items-center gap-1.5 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#6B5F45] hover:text-[#8A6508] disabled:opacity-50"
              >
                <Trash2 size={14} />
                Clear
              </button>

              <button
                onClick={handleExplain}
                disabled={!sourceCode.trim() || loading}
                className="flex items-center gap-2 rounded-xl gt-gold text-[#2A1E05] px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Explaining...
                  </>
                ) : (
                  <>
                    <BookOpen size={17} />
                    Explain Code
                    <Sparkles size={15} className="text-[#8A6508]" />
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Errors */}
        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-400/20 bg-red-400/[0.05] p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {activityError && (
          <p className="mt-3 text-xs text-amber-700">
            {activityError}
          </p>
        )}

        {/* Explanation results */}
        <section className="mt-6 overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A227]/25 p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#B8860B]/10 p-2.5">
                <GraduationCap size={21} className="text-[#8A6508]" />
              </div>

              <div>
                <h2 className="font-semibold">Code explanation</h2>

                <p className="mt-1 text-xs text-[#7A6C4C]">
                  Your personalized programming guide
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {speechStatus === "idle" ? (
                <button
                  onClick={handleSpeak}
                  disabled={!result}
                  title={
                    !result
                      ? "Explain code to enable voice playback"
                      : undefined
                  }
                  className="flex items-center gap-1.5 rounded-lg border border-[#B8860B]/20 px-3 py-2 text-xs text-[#8A6508] hover:bg-[#B8860B]/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Volume2 size={14} />
                  Voice explainer
                </button>
              ) : (
                <>
                  <button
                    onClick={handlePauseResume}
                    disabled={speechPreparing}
                    className="flex items-center gap-1.5 rounded-lg border border-[#B8860B]/20 px-3 py-2 text-xs text-[#8A6508] hover:bg-[#B8860B]/10"
                  >
                    {speechStatus === "speaking" ? (
                      <Pause size={14} />
                    ) : (
                      <Play size={14} />
                    )}
                    {speechStatus === "speaking" ? "Pause" : "Resume"}
                  </button>
                  <button
                    onClick={stopSpeech}
                    className="flex items-center gap-1.5 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#6B5F45] hover:text-[#8A6508]"
                  >
                    <Square size={14} />
                    Stop
                  </button>
                  <span
                    className="text-xs text-[#7A6C4C]"
                    aria-live="polite"
                  >
                    {speechPreparing ? (
                      <span className="flex items-center gap-1.5">
                        <LoaderCircle size={13} className="animate-spin" />
                        Generating speech...
                      </span>
                    ) : speechStatus === "speaking"
                      ? "Speaking explanation..."
                      : "Speech paused"}
                  </span>
                </>
              )}
              {result ? (
                <>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#6B5F45] hover:text-[#8A6508]"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? "Copied" : "Copy"}
                  </button>

                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-1.5 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-xs text-[#6B5F45] hover:text-[#8A6508]"
                  >
                    <Download size={14} />
                    Download
                  </button>
                </>
              ) : (
                <span className="text-xs text-[#7A6C4C]">
                  Explain code to enable voice playback.
                </span>
              )}
            </div>
          </div>

          {result && (
            <div className="flex flex-wrap items-end gap-4 border-b border-[#C9A227]/25 px-5 py-4">
              <label className="grid gap-2 text-xs text-[#6B5F45]">
                Language
                <select
                  value={speechLanguage}
                  onChange={handleSpeechLanguageChange}
                  disabled={speechPreparing}
                  className="min-w-36 rounded-lg border border-[#C9A227]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241C0C] outline-none focus:border-[#C9A227]"
                >
                  {speechLanguages.map((language) => (
                    <option key={language.value} value={language.value}>
                      {language.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-xs text-[#6B5F45]">
                Voice
                <select
                  value={selectedVoice}
                  onChange={handleVoiceChange}
                  disabled={speechPreparing}
                  className="min-w-52 rounded-lg border border-[#C9A227]/25 bg-[#FFFDF8] px-3 py-2 text-sm text-[#241C0C] outline-none focus:border-[#C9A227]"
                >
                  {speechVoices.map((voice) => (
                    <option key={voice.value} value={voice.value}>
                      {voice.label} ({voice.style})
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid min-w-52 gap-2 text-xs text-[#6B5F45]">
                Speech speed: {speechRate.toFixed(2)}x
                <input
                  type="range"
                  min="0.75"
                  max="1.5"
                  step="0.05"
                  value={speechRate}
                  onChange={handleSpeechRateChange}
                  className="accent-[#B8860B]"
                />
              </label>
              <p className="max-w-64 text-xs leading-relaxed text-[#7A6C4C]">
                Speech is generated with Gemini audio, so it works without
                device-installed voices.
              </p>
            </div>
          )}

          {speechError && (
            <p
              role="alert"
              className="border-b border-[#C9A227]/25 px-5 py-3 text-xs text-red-700"
            >
              {speechError}
            </p>
          )}

          {!result ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center px-5 py-12 text-center">
              <div className="gt-bob mb-4 rounded-2xl bg-[#C9A227]/[0.08] p-4">
                <BookOpen size={30} className="text-[#7A6C4C]" />
              </div>

              <h3 className="font-semibold">
                Ready to explain your code
              </h3>

              <p className="mt-2 max-w-md text-xs leading-6 text-[#7A6C4C]">
                Add your source code and choose your preferred explanation
                level. Your explanation will appear here.
              </p>
            </div>
          ) : (
            <div className="gt-stagger space-y-6 p-5">

              {/* Summary */}
              <div className="rounded-xl border border-[#C9A227]/15 bg-[#C9A227]/[0.05] p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8A6508]">
                  <Sparkles size={16} />
                  Overall summary
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#4A3F28]">
                  {result.summary}
                </p>
              </div>

              {/* Purpose */}
              <div>
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                  <Lightbulb size={17} className="text-[#8A6508]" />
                  What does this code do?
                </div>

                <p className="whitespace-pre-wrap rounded-xl border border-[#C9A227]/25 bg-[#FBF6EA] p-4 text-sm leading-7 text-[#6B5F45]">
                  {result.purpose}
                </p>
              </div>

              {/* Line by line */}
              <div>
                <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
                  <ListChecks size={18} className="text-[#8A6508]" />
                  Line-by-line explanation
                </div>

                <div className="gt-stagger space-y-3">
                  {result.lineExplanations.map((item, index) => (
                    <div
                      key={`${item.line}-${index}`}
                      className="rounded-xl border border-[#C9A227]/25 bg-[#FBF6EA] p-4"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#C9A227]/15 text-xs font-bold text-[#8A6508]">
                          {item.line}
                        </span>

                        <code className="overflow-x-auto whitespace-pre font-mono text-xs text-[#8A6508]">
                          {item.code || "(blank line)"}
                        </code>
                      </div>

                      <p className="ml-10 mt-3 whitespace-pre-wrap text-xs leading-6 text-[#6B5F45]">
                        {item.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Concepts */}
              <div>
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                  <Brain size={18} className="text-[#9A5B13]" />
                  Important concepts
                </div>

                <div className="gt-stagger grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {result.concepts.map((concept, index) => (
                    <div
                      key={`${concept}-${index}`}
                      className="flex items-center gap-3 rounded-xl border border-[#C9A227]/25 bg-[#FBF6EA] p-4"
                    >
                      <Check size={16} className="shrink-0 text-[#8A6508]" />

                      <span className="text-xs text-[#4A3F28]">
                        {concept}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-xs leading-5 text-[#7A6C4C]">
                Review the explanation alongside your source code to
                understand how the program works.
              </p>

              <section className="rounded-xl border border-[#B8860B]/20 bg-[#B8860B]/[0.04] p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-semibold">
                      <Brain size={17} className="text-[#9A5B13]" />
                      Check your understanding
                    </h3>
                    <p className="mt-1 text-xs text-[#7A6C4C]">
                      Generate a short quiz from this explanation.
                    </p>
                  </div>
                  <button
                    onClick={handleGenerateQuiz}
                    disabled={quizLoading}
                    className="flex items-center gap-2 rounded-lg border border-[#B8860B]/20 px-4 py-2.5 text-xs text-[#9A5B13] transition hover:bg-[#B8860B]/10 disabled:opacity-50"
                  >
                    {quizLoading ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : (
                      <Sparkles size={14} />
                    )}
                    {quizLoading ? "Creating quiz..." : "Generate quiz"}
                  </button>
                </div>

                {quizError && (
                  <p role="alert" className="mt-4 text-xs text-red-700">
                    {quizError}
                  </p>
                )}

                {quizQuestions.length > 0 && (
                  <div className="mt-5 space-y-5">
                    {quizQuestions.map((question, questionIndex) => (
                      <fieldset
                        key={`${question.question}-${questionIndex}`}
                        className="rounded-xl border border-[#C9A227]/25 bg-[#FBF6EA] p-4"
                      >
                        <legend className="px-1 text-sm font-medium text-[#3A2F17]">
                          {questionIndex + 1}. {question.question}
                        </legend>
                        <div className="mt-2 space-y-2">
                          {question.options.map((option, optionIndex) => {
                            const isSelected =
                              quizAnswers[questionIndex] === optionIndex;
                            const isCorrect =
                              quizSubmitted &&
                              question.correctIndex === optionIndex;
                            const isIncorrect =
                              quizSubmitted &&
                              isSelected &&
                              !isCorrect;

                            return (
                              <label
                                key={`${option}-${optionIndex}`}
                                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm ${
                                  isCorrect
                                    ? "border-green-600/40 bg-green-50 text-green-700"
                                    : isIncorrect
                                      ? "border-red-400/30 bg-red-400/5 text-red-700"
                                      : "border-[#C9A227]/25 text-[#4A3F28]"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={`quiz-question-${questionIndex}`}
                                  checked={isSelected}
                                  disabled={quizSubmitted}
                                  onChange={() =>
                                    setQuizAnswers((previous) => ({
                                      ...previous,
                                      [questionIndex]: optionIndex,
                                    }))
                                  }
                                  className="mt-1 accent-[#B8860B]"
                                />
                                <span>{option}</span>
                              </label>
                            );
                          })}
                        </div>
                        {quizSubmitted && (
                          <p className="mt-3 text-xs leading-5 text-[#6B5F45]">
                            {question.explanation}
                          </p>
                        )}
                      </fieldset>
                    ))}

                    <div className="flex flex-wrap items-center gap-3">
                      {!quizSubmitted ? (
                        <button
                          onClick={() => setQuizSubmitted(true)}
                          disabled={
                            Object.keys(quizAnswers).length !==
                            quizQuestions.length
                          }
                          className="rounded-lg gt-gold text-[#2A1E05] px-4 py-2.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Check answers
                        </button>
                      ) : (
                        <>
                          <p
                            className="text-sm font-semibold text-[#8A6508]"
                            role="status"
                          >
                            Score:{" "}
                            {
                              quizQuestions.filter(
                                (question, index) =>
                                  quizAnswers[index] === question.correctIndex
                              ).length
                            }{" "}
                            / {quizQuestions.length}
                          </p>
                          <button
                            onClick={handleGenerateQuiz}
                            disabled={quizLoading}
                            className="rounded-lg border border-[#C9A227]/25 px-4 py-2.5 text-xs text-[#4A3F28] hover:text-[#8A6508]"
                          >
                            Try another quiz
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}
        </section>

        {/* Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C9A227]/25 bg-white px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#C9A227]/10 p-2">
              <GraduationCap size={17} className="text-[#8A6508]" />
            </div>

            <div>
              <p className="text-xs font-semibold">
                CodePilot Learning Assistant
              </p>

              <p className="mt-1 text-[10px] text-[#7A6C4C]">
                Learn programming one line at a time.
              </p>
            </div>
          </div>

          <span className="rounded-full border border-[#B8860B]/20 bg-[#B8860B]/5 px-3 py-1.5 text-[10px] text-[#8A6508]">
            AI connected
          </span>
        </div>
      </main>
    </div>
  );
}