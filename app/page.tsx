"use client";

import { useEffect, useRef, useState } from "react";

type Theme = "light" | "dark";

type Clarifications = {
  q1: string;
  q2: string;
  q3: string;
};

export default function Home() {
  const [goal, setGoal] = useState("");
  const [step, setStep] = useState<"goal" | "clarify" | "result">("goal");

  const [clarify, setClarify] = useState<Clarifications>({
    q1: "",
    q2: "",
    q3: "",
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const [progress, setProgress] = useState(0);
  const progressTimer = useRef<number | null>(null);

  const [theme, setTheme] = useState<Theme>("light");

  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | null>(null);

  /* ---------------- THEME ---------------- */
  useEffect(() => {
    const saved = (localStorage.getItem("theme") as Theme | null) ?? null;
    const prefersDark =
      window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ?? false;

    const initial = saved ?? (prefersDark ? "dark" : "light");
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  /* ---------------- PROGRESS ---------------- */
  const startProgress = () => {
    setProgress(10);
    if (progressTimer.current) window.clearInterval(progressTimer.current);
    progressTimer.current = window.setInterval(() => {
      setProgress((p) => {
        if (p < 70) return p + 6;
        if (p < 90) return p + 1;
        return p;
      });
    }, 250);
  };

  const stopProgress = () => {
    if (progressTimer.current) window.clearInterval(progressTimer.current);
    setProgress(100);
    window.setTimeout(() => setProgress(0), 400);
  };

  /* ---------------- FLOW ---------------- */
  const resetAll = () => {
    setGoal("");
    setClarify({ q1: "", q2: "", q3: "" });
    setResult(null);
    setError("");
    setProgress(0);
    setStep("goal");
  };

  const onContinue = () => {
    if (!goal.trim()) {
      setError("Enter a goal.");
      return;
    }
    setError("");
    setResult(null);
    setStep("clarify");
  };

  /* ---------------- API ---------------- */
  const generate = async () => {
    if (!goal.trim()) {
      setError("Enter a goal.");
      setStep("goal");
      return;
    }

    if (!clarify.q1.trim() || !clarify.q2.trim() || !clarify.q3.trim()) {
      setError("Answer all 3 questions.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    startProgress();

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal,
          clarifications: clarify,
          variation: Math.random().toString(36).slice(2, 8),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Request failed");

      setResult(data);
      setStep("result");
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong");
    } finally {
      setLoading(false);
      stopProgress();
    }
  };

  const regenerate = async () => {
    await generate();
  };

  /* ---------------- COPY (reliable) ---------------- */
  const showCopied = () => {
    setCopied(true);
    if (copiedTimer.current) window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(false), 1100);
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showCopied();
      return;
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showCopied();
      } catch {
        setError("Copy failed. Try selecting the text and copying manually.");
      }
    }
  };

  return (
    <main className="min-h-screen bg-white text-black dark:bg-[#0B0C10] dark:text-gray-100 transition-colors duration-300">
      {/* Glow */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-1/2 top-[-200px] h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-black/5 blur-3xl dark:bg-white/10" />
      </div>

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-8 py-6">
        <div className="text-lg font-semibold tracking-tight">
          Prompt Architect
        </div>

        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-sm shadow-sm backdrop-blur hover:bg-white
                     dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
          aria-label="Toggle theme"
        >
          <span>{theme === "dark" ? "Dark" : "Light"}</span>
          <div className="relative h-5 w-9 rounded-full bg-black/10 dark:bg-white/20">
            <div
              className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white shadow transition-all duration-300 ${
                theme === "dark" ? "left-5" : "left-1"
              }`}
            />
          </div>
        </button>
      </div>

      {/* Hero */}
      <div className="relative z-10 flex flex-col items-center px-6 py-16 text-center">
        <h1 className="max-w-3xl text-5xl font-bold tracking-tight">
          Stop guessing what to ask AI.
        </h1>

        <p className="mt-6 max-w-xl text-lg text-black/60 dark:text-white/70">
          Answer 3 quick questions and get a structured prompt that actually
          produces a useful response.
        </p>

        {/* Example Prompts */}
        {step === "goal" && (
          <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
            {[
              "I want to land a $100k remote job",
              "Help me find cheap flights to Europe",
              "Create a 30-day fitness plan",
              "Grow my TikTok to 10k followers",
            ].map((example) => (
              <button
                key={example}
                onClick={() => setGoal(example)}
                className="rounded-full border border-black/10 px-4 py-2 text-black/70 hover:bg-black/[0.03]
                           dark:border-white/10 dark:text-white/70 dark:hover:bg-white/5 transition"
              >
                {example}
              </button>
            ))}
          </div>
        )}

        {/* Card */}
        <div className="mt-12 w-full max-w-2xl text-left">
          <div className="rounded-3xl border border-black/10 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5">
            {/* STEP 1 */}
            {step === "goal" && (
              <>
                <textarea
                  rows={4}
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder='e.g. "I want to become a millionaire by 26"'
                  className="w-full resize-none rounded-2xl border border-black/10 bg-white p-5 text-base shadow-sm outline-none focus:ring-2 focus:ring-black/10
                             dark:border-white/10 dark:bg-[#111318] dark:text-white dark:placeholder:text-white/40"
                />

                <div className="mt-5 flex gap-4">
                  <button
                    onClick={onContinue}
                    className="flex-1 rounded-2xl bg-black py-3 text-sm font-medium text-white dark:bg-white dark:text-black"
                  >
                    Continue
                  </button>

                  <button
                    onClick={resetAll}
                    className="flex-1 rounded-2xl border border-black/10 py-3 text-sm font-medium text-black/70 hover:bg-black/[0.03]
                               dark:border-white/10 dark:text-white/75 dark:hover:bg-white/5"
                  >
                    Reset
                  </button>
                </div>
              </>
            )}

            {/* STEP 2 */}
            {step === "clarify" && (
              <>
                <div className="space-y-6">
                  <div>
                    <label className="text-sm font-medium">
                      1) Who is this for / what’s your starting point?
                    </label>
                    <p className="mt-1 text-xs text-black/50 dark:text-white/50">
                      Example: “Me (23), beginner, 10 hours/week, no prior experience”
                    </p>
                    <input
                      value={clarify.q1}
                      onChange={(e) =>
                        setClarify((c) => ({ ...c, q1: e.target.value }))
                      }
                      className="mt-2 w-full rounded-2xl border border-black/10 bg-white p-4 text-sm outline-none focus:ring-2 focus:ring-black/10
                                 dark:border-white/10 dark:bg-[#111318] dark:text-white dark:placeholder:text-white/40"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">
                      2) What constraints matter most?
                    </label>
                    <p className="mt-1 text-xs text-black/50 dark:text-white/50">
                      Example: “Budget $300, must be legal/ethical, timeline 30 days”
                    </p>
                    <input
                      value={clarify.q2}
                      onChange={(e) =>
                        setClarify((c) => ({ ...c, q2: e.target.value }))
                      }
                      className="mt-2 w-full rounded-2xl border border-black/10 bg-white p-4 text-sm outline-none focus:ring-2 focus:ring-black/10
                                 dark:border-white/10 dark:bg-[#111318] dark:text-white dark:placeholder:text-white/40"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium">
                      3) How do you want the answer formatted?
                    </label>
                    <p className="mt-1 text-xs text-black/50 dark:text-white/50">
                      Example: “Step-by-step checklist + examples + common mistakes”
                    </p>
                    <input
                      value={clarify.q3}
                      onChange={(e) =>
                        setClarify((c) => ({ ...c, q3: e.target.value }))
                      }
                      className="mt-2 w-full rounded-2xl border border-black/10 bg-white p-4 text-sm outline-none focus:ring-2 focus:ring-black/10
                                 dark:border-white/10 dark:bg-[#111318] dark:text-white dark:placeholder:text-white/40"
                    />
                  </div>
                </div>

                <div className="mt-6 flex gap-4">
                  <button
                    onClick={() => setStep("goal")}
                    disabled={loading}
                    className="flex-1 rounded-2xl border border-black/10 py-3 text-sm font-medium text-black/70 hover:bg-black/[0.03]
                               dark:border-white/10 dark:text-white/75 dark:hover:bg-white/5 disabled:opacity-50"
                  >
                    Back
                  </button>

                  <button
                    onClick={generate}
                    disabled={loading}
                    className="flex-1 rounded-2xl bg-black py-3 text-sm font-medium text-white disabled:opacity-60
                               dark:bg-white dark:text-black"
                  >
                    {loading ? "Generating..." : "Generate Prompt"}
                  </button>
                </div>

                <div className="mt-4 h-1 w-full bg-black/5 dark:bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-black dark:bg-white transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </>
            )}
          </div>

          {error && (
            <p className="mt-4 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
        </div>

        {/* RESULT */}
        {step === "result" && result && (
          <div className="mt-16 w-full max-w-3xl text-left">
            <div className="rounded-3xl border border-black/10 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5">
              <div className="flex justify-between items-center gap-4">
                <h2 className="text-lg font-semibold">Copy-Ready Prompt</h2>

                <div className="flex items-center gap-3">
                  {copied && (
                    <span className="text-sm text-black/60 dark:text-white/70">
                      Copied ✓
                    </span>
                  )}

                  <button
                    onClick={() => copy(result.copy_ready_prompt)}
                    className="rounded-xl border border-black/10 px-4 py-2 text-sm hover:bg-black/[0.03]
                               dark:border-white/10 dark:hover:bg-white/5"
                  >
                    Copy
                  </button>

                  <button
                    onClick={regenerate}
                    disabled={loading}
                    className="rounded-xl border border-black/10 px-4 py-2 text-sm hover:bg-black/[0.03] disabled:opacity-50
                               dark:border-white/10 dark:hover:bg-white/5"
                  >
                    Regenerate
                  </button>
                </div>
              </div>

              <pre className="mt-4 whitespace-pre-wrap rounded-2xl bg-black/[0.02] p-4 text-sm text-black/80 dark:bg-white/5 dark:text-white/85">
                {result.copy_ready_prompt}
              </pre>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={resetAll}
                  className="rounded-2xl bg-black px-5 py-3 text-sm font-medium text-white hover:opacity-90
                             dark:bg-white dark:text-black"
                >
                  New prompt
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}