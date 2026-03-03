import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function safeJsonParse(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}\s*$/);
    if (match) return JSON.parse(match[0]);
    throw new Error("Model did not return valid JSON.");
  }
}

export async function POST(req: Request) {
  try {
    const { goal, clarifications, variation } = await req.json();

    if (!goal || typeof goal !== "string") {
      return Response.json({ error: "Missing goal" }, { status: 400 });
    }

    const q1 = clarifications?.q1 ?? "";
    const q2 = clarifications?.q2 ?? "";
    const q3 = clarifications?.q3 ?? "";

    const r = await openai.responses.create({
      model: "gpt-5-mini",
      instructions:
        "You are Prompt Architect. Return only valid JSON. The copy-ready prompt must be high-quality, structured, and specific.",
      input: `TASK:
Create a HIGH-QUALITY copy-ready prompt that the user can paste into any AI assistant.

Rules:
- The goal is the user's intent.
- Use the clarifying answers to make the prompt specific and actionable.
- The copy-ready prompt MUST include sections:
  Role, Objective, Context, Constraints, Output Format, Quality Bar.
- Keep it concise but detailed enough to produce a great answer.
- Make this version meaningfully different if Variation is different:
  different phrasing, different structure, different angle, but same intent.

Return JSON exactly:
{
  "copy_ready_prompt": ""
}

User goal:
${goal}

Clarifying answers:
1) Who/starting point: ${q1}
2) Constraints: ${q2}
3) Desired output format: ${q3}

Variation:
${variation ?? "default"}
`,
    });

    const json = safeJsonParse(r.output_text || "");
    return Response.json(json);
  } catch (e: any) {
    console.error("API /generate error:", e);
    return Response.json(
      { error: e?.message ?? "Server error" },
      { status: 500 }
    );
  }
}