import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  ArrowDown,
  CircleCheck,
  CirclePlay,
  Download,
  GitBranch,
  Lightbulb,
  LoaderCircle,
  Sparkles,
} from "lucide-react";
import BackToDashboard from "../components/BackToDashboard.jsx";
import { apiRequest } from "../utils/api.js";
import "../styles/ivory-theme.css";
import "../styles/workflow-print.css";

const levels = ["Beginner", "Intermediate", "Advanced"];

export default function WorkflowVisualizer() {
  const location = useLocation();
  const [topic, setTopic] = useState(location.state?.topic || "");
  const [level, setLevel] = useState("Beginner");
  const [workflow, setWorkflow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleVisualize(event) {
    event.preventDefault();
    if (!topic.trim() || loading) return;

    setLoading(true);
    setWorkflow(null);
    setError("");

    try {
      const data = await apiRequest("/api/ai/workflow", {
        method: "POST",
        body: JSON.stringify({ topic: topic.trim(), level }),
      });

      if (
        !data.success ||
        !data.result ||
        !Array.isArray(data.result.steps) ||
        data.result.steps.length < 3
      ) {
        throw new Error(data.message || "The workflow response was incomplete.");
      }

      setWorkflow(data.result);
    } catch (requestError) {
      console.error("Workflow visualization failed:", requestError);
      setError(
        requestError.message || "Unable to visualize this workflow. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleDownloadPdf() {
    if (!workflow) return;

    const originalTitle = document.title;
    const safeTitle = workflow.title
      .replace(/[<>:"/\\|?*]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 80);

    try {
      document.title = `CodePilot - ${safeTitle || "Workflow"}`;
      window.print();
    } catch (printError) {
      console.error("Workflow PDF export failed:", printError);
      setError("Could not open the print dialog to save this workflow as a PDF.");
    } finally {
      document.title = originalTitle;
    }
  }

  return (
    <div className="gt-page gt-app-theme min-h-screen text-[#241C0C]">
      <main className="mx-auto max-w-[1300px] p-5 md:p-8">
        <div className="mb-8">
          <div className="mb-4"><BackToDashboard /></div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[#8A6508]">
            <Sparkles size={16} /> AI-powered learning
          </div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Workflow Visualizer<span>.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6B5F45]">
            Turn a topic into a visual, step-by-step explanation with clear
            decision points and a key takeaway.
          </p>
        </div>

        <div className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
          <section className="h-fit overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white">
            <div className="flex items-center gap-3 border-b border-[#C9A227]/25 p-5">
              <div className="rounded-xl bg-[#C9A227]/15 p-2.5">
                <GitBranch size={20} className="text-[#8A6508]" />
              </div>
              <div>
                <h2 className="font-semibold">What do you want to understand?</h2>
                <p className="mt-1 text-xs text-[#7A6C4C]">
                  Enter a process, concept, or system
                </p>
              </div>
            </div>

            <form onSubmit={handleVisualize} className="space-y-5 p-5">
              <div>
                <label htmlFor="workflow-topic" className="mb-2 block text-sm font-medium">
                  Topic
                </label>
                <textarea
                  id="workflow-topic"
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  maxLength={3000}
                  rows={5}
                  placeholder="For example: How does an online payment work?"
                  className="w-full resize-y rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] px-4 py-3 text-sm outline-none focus:border-[#C9A227]"
                  required
                />
                <p className="mt-1 text-right text-xs text-[#7A6C4C]">
                  {topic.length}/3000
                </p>
              </div>

              <div>
                <label htmlFor="workflow-level" className="mb-2 block text-sm font-medium">
                  Explanation level
                </label>
                <select
                  id="workflow-level"
                  value={level}
                  onChange={(event) => setLevel(event.target.value)}
                  className="w-full rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] px-4 py-3 text-sm outline-none focus:border-[#C9A227]"
                >
                  {levels.map((item) => <option key={item}>{item}</option>)}
                </select>
              </div>

              {error && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={!topic.trim() || loading}
                className="gt-gold flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <><LoaderCircle size={17} className="animate-spin" /> Building your workflow...</>
                ) : (
                  <><Sparkles size={17} /> Visualize workflow</>
                )}
              </button>
            </form>
          </section>

          <section
            id="workflow-print-area"
            aria-live="polite"
            className="min-h-[520px] overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-white"
          >
            <div className="workflow-print-brand hidden">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#8A6508]">
                CodePilot
              </p>
              <p className="mt-1 text-xs text-[#6B5F45]">AI Workflow Guide</p>
            </div>
            <div className="flex items-center justify-between gap-3 border-b border-[#C9A227]/25 p-5">
              <div>
                <h2 className="font-semibold">Your visual workflow</h2>
                <p className="mt-1 text-xs text-[#7A6C4C]">
                  Follow each step from beginning to outcome
                </p>
              </div>
              {workflow && (
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="workflow-no-print flex shrink-0 items-center gap-2 rounded-lg border border-[#C9A227]/30 bg-[#FFF9E8] px-3 py-2 text-xs font-semibold text-[#6E5108] hover:bg-[#FDF0C6]"
                >
                  <Download size={14} />
                  Download PDF
                </button>
              )}
            </div>
            {loading ? (
              <div className="flex min-h-[440px] flex-col items-center justify-center p-8 text-center">
                <LoaderCircle size={30} className="mb-4 animate-spin text-[#8A6508]" />
                <p className="font-semibold">Mapping out the workflow...</p>
              </div>
            ) : workflow ? (
              <div className="p-5 md:p-7">
                <div className="mb-7 rounded-2xl border border-[#C9A227]/20 bg-[#FFFDF8] p-5">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[#8A6508]">
                    {level} overview
                  </p>
                  <h3 className="text-xl font-bold">{workflow.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B5F45]">
                    {workflow.overview}
                  </p>
                </div>
                <div className="mx-auto flex max-w-2xl flex-col items-center">
                  <div className="flex items-center gap-2 rounded-full border border-[#B8860B]/30 bg-[#FFF9E8] px-4 py-2 text-sm font-semibold text-[#6E5108]">
                    <CirclePlay size={17} /> Start
                  </div>
                  <ArrowDown size={20} className="my-2 text-[#C9A227]" aria-hidden="true" />
                  {workflow.steps.map((step, index) => (
                    <div key={`${step.title}-${index}`} className="flex w-full flex-col items-center">
                      <article className={`w-full rounded-2xl border p-4 md:p-5 ${step.type === "decision" ? "border-[#D9BC6A]/60 bg-[#FFFCF2]" : "border-[#C9A227]/25 bg-white"}`}>
                        <div className="flex items-start gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C9A227]/15 text-sm font-bold text-[#8A6508]">
                            {index + 1}
                          </span>
                          <div>
                            <div className="mb-1 flex flex-wrap items-center gap-2">
                              <h4 className="font-semibold">{step.title}</h4>
                              {step.type === "decision" && (
                                <span className="rounded-full bg-[#C9A227]/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#8A6508]">
                                  Decision
                                </span>
                              )}
                            </div>
                            <p className="text-sm leading-relaxed text-[#6B5F45]">
                              {step.description}
                            </p>
                          </div>
                        </div>
                        {step.type === "decision" && (
                          <div className="mt-4 grid gap-2 sm:grid-cols-2">
                            <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
                              <strong>Yes:</strong> {step.yesPath}
                            </p>
                            <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                              <strong>No:</strong> {step.noPath}
                            </p>
                          </div>
                        )}
                      </article>
                      <ArrowDown size={20} className="my-2 text-[#C9A227]" aria-hidden="true" />
                    </div>
                  ))}
                  <div className="flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800">
                    <CircleCheck size={17} /> Outcome
                  </div>
                </div>
                <div className="mt-7 flex gap-3 rounded-2xl border border-[#C9A227]/25 bg-[#FFF9E8] p-4">
                  <Lightbulb size={19} className="mt-0.5 shrink-0 text-[#A87B0A]" />
                  <div>
                    <h4 className="text-sm font-semibold text-[#4A3F28]">Key takeaway</h4>
                    <p className="mt-1 text-sm leading-relaxed text-[#6B5F45]">
                      {workflow.takeaway}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex min-h-[440px] flex-col items-center justify-center p-8 text-center">
                <div className="mb-5 rounded-2xl bg-[#C9A227]/10 p-4 text-[#8A6508]">
                  <GitBranch size={30} />
                </div>
                <h3 className="font-semibold">Your workflow will appear here</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#7A6C4C]">
                  Enter a topic to see its steps, decision points, and the key idea to remember.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}