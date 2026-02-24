"use client";

import { useState } from "react";

export default function BuildPage() {
  const [goal, setGoal] = useState("");
  const [copied, setCopied] = useState(false);

  const [blueprint, setBlueprint] = useState<null | {
    role: string;
    objective: string;
    context: string;
    constraints: string[];
    outputFormat: string;
    clarityScore: number;
  }>(null);

  const handleGenerate = () => {
    const trimmed = goal.trim();

    const score =
      trimmed.length === 0 ? 0 : Math.min(95, 55 + Math.floor(trimmed.length / 6));

    setBlueprint({
      role: "Expert assistant",
      objective: trimmed || "Describe what you want to accomplish.",
      context:
        "Assume the user wants clear, practical guidance and an actionable result.",
      constraints: [
        "Ask 1–3 clarifying questions if something is missing.",
        "Be concise and direct.",
        "Use the user's context and constraints.",
      ],
      outputFormat:
        "Give a step-by-step plan with bullet points and a short summary.",
      clarityScore: score,
    });
  };

  const handleCopy = async () => {
    if (!blueprint) return;

    const text = `Role: ${blueprint.role}

Objective: ${blueprint.objective}

Context: ${blueprint.context}

Constraints:
- ${blueprint.constraints.join("\n- ")}

Output format: ${blueprint.outputFormat}`;

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <main className="min-h-screen bg-white px-6 py-16">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
          Build your prompt
        </h1>

        <p className="mt-3 text-gray-600">
          Tell me what you want to accomplish. I’ll turn it into a structured AI
          blueprint.
        </p>

        <textarea
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          className="mt-8 w-full rounded-lg border border-gray-300 p-3 text-gray-900"
          rows={5}
          placeholder="Example: I want to negotiate my salary…"
        />

        <button
          onClick={handleGenerate}
          disabled={!goal.trim()}
          className="mt-4 rounded-lg bg-blue-600 px-5 py-2.5 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Generate Blueprint
        </button>

        {blueprint && (
          <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Blueprint</h2>

              <button
                onClick={handleCopy}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-100"
              >
                {copied ? "Copied ✓" : "Copy Blueprint"}
              </button>
            </div>

            <p className="mt-3 text-sm text-gray-800">
              Role: {blueprint.role}
            </p>

            <p className="mt-2 text-sm text-gray-800">
              Objective: {blueprint.objective}
            </p>

            <p className="mt-2 text-sm text-gray-800">
              Context: {blueprint.context}
            </p>

            <ul className="mt-2 list-disc pl-5 text-sm text-gray-800">
              {blueprint.constraints.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>

            <p className="mt-2 text-sm text-gray-800">
              Output format: {blueprint.outputFormat}
            </p>

            <p className="mt-2 text-xs text-gray-500">
              Clarity Score: {blueprint.clarityScore}/100
            </p>
          </div>
        )}
      </div>
    </main>
  );
}