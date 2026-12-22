import { NextResponse } from "next/server";

export const maxDuration = 30;

const SYSTEM = `Extract LLM workload details from the user's description.
Reply with JSON only, in this shape:
{"requests_per_month": number, "input_tokens_per_request": number, "output_tokens_per_request": number,
 "current_model": "gpt-4o" | "gpt-4o-mini" | "claude-sonnet" | "claude-haiku" | "gemini-pro" | "gemini-flash",
 "quality_requirement": "must_stay_frontier" | "small_ok",
 "shared_prefix_share": number between 0 and 1,
 "batchable_share": number between 0 and 1}
If details are missing, use reasonable estimates.`;

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const description = body?.description;

  if (!description || typeof description !== "string") {
    return NextResponse.json(
      { error: "Description is required" },
      { status: 400 },
    );
  }
  if (description.length > 500) {
    return NextResponse.json(
      { error: "Description too long (max 500 characters)" },
      { status: 400 },
    );
  }

  const key = process.env.GROQ_API_KEY;
  if (!key) {
    return NextResponse.json({
      success: false,
      notes: ["Parsing is not configured. Please use the form."],
    });
  }

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL ?? "openai/gpt-oss-20b",
        temperature: 0,
        max_tokens: 1000,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: description },
        ],
      }),
    });

    if (!res.ok) throw new Error(`Groq returned ${res.status}`);
    const json = await res.json();
    const data = JSON.parse(json.choices[0].message.content);

    return NextResponse.json({
      success: true,
      data,
      notes: ["Form filled from your description. Please review the values."],
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({
      success: false,
      notes: ["Could not parse the description. Please use the form."],
    });
  }
}
