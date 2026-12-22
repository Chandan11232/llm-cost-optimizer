import { NextResponse } from "next/server";

export const config = {
  // Borrow timeout and size from Next.js defaults
  timeout: 30,
};

// POST: Parse plain-English LLM workload description
export async function POST(request: Request) {
  try {
    const { description } = await request.json();

    if (!description) {
      return NextResponse.json(
        { error: "Description is required" },
        { status: 400 }
      );
    }

    // Fallback: return structured empty result when OpenAI not configured
    return NextResponse.json({
      success: true,
      data: [{
        id: "1",
        current_provider: "openai",
        current_model: "gpt-4o",
        requests_per_month: 0,
        input_tokens_per_request: 0,
        output_tokens_per_request: 0,
        task_type: "chat",
        quality_requirement: "must_stay_frontier",
        shared_prefix_share: null,
        batchable_share: null,
      }],
      notes: ["OpenAI API key not configured - using manual form fallback"],
    });

  } catch (error: any) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to parse description" },
      { status: 500 }
    );
  }
}