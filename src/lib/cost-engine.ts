export type Tier = "frontier" | "small";

export type ModelInfo = {
  id: string;
  provider: string;
  label: string;
  inputPrice: number;  // USD per 1M input tokens (illustrative, verify)
  outputPrice: number; // USD per 1M output tokens (illustrative, verify)
  tier: Tier;
};

export const MODELS: ModelInfo[] = [
  { id: "gpt-4o", provider: "openai", label: "GPT-4o", inputPrice: 2.5, outputPrice: 10, tier: "frontier" },
  { id: "gpt-4o-mini", provider: "openai", label: "GPT-4o mini", inputPrice: 0.15, outputPrice: 0.6, tier: "small" },
  { id: "claude-sonnet", provider: "anthropic", label: "Claude Sonnet", inputPrice: 3, outputPrice: 15, tier: "frontier" },
  { id: "claude-haiku", provider: "anthropic", label: "Claude Haiku", inputPrice: 0.8, outputPrice: 4, tier: "small" },
  { id: "gemini-pro", provider: "google", label: "Gemini Pro", inputPrice: 1.25, outputPrice: 10, tier: "frontier" },
  { id: "gemini-flash", provider: "google", label: "Gemini Flash", inputPrice: 0.1, outputPrice: 0.4, tier: "small" },
];

export type Inputs = {
  requests_per_month: number;
  input_tokens_per_request: number;
  output_tokens_per_request: number;
  current_model: string;
  quality_requirement: "must_stay_frontier" | "small_ok";
  shared_prefix_share: number; // 0-1
  batchable_share: number;     // 0-1
};

const findModel = (id: string) => MODELS.find((m) => m.id === id) ?? MODELS[0];

export const costFor = (m: ModelInfo, i: Inputs) =>
  (i.requests_per_month * i.input_tokens_per_request * m.inputPrice +
    i.requests_per_month * i.output_tokens_per_request * m.outputPrice) / 1_000_000;

export const optimizeCost = (i: Inputs) => {
  const current = findModel(i.current_model);
  const currentCost = costFor(current, i);

  // 1. Model downgrade: cheapest model allowed by the quality requirement
  const allowed = MODELS.filter((m) =>
    i.quality_requirement === "small_ok" ? true : m.tier === "frontier"
  );
  const best = allowed.reduce((a, b) => (costFor(b, i) < costFor(a, i) ? b : a));
  const recommended = costFor(best, i) < currentCost ? best : current;
  const costAfterModel = costFor(recommended, i);
  const downgrade_savings = currentCost - costAfterModel;

  // 2. Prompt caching: ~90% off the cached share of input tokens
  const inputCostAfterModel =
    (i.requests_per_month * i.input_tokens_per_request * recommended.inputPrice) / 1_000_000;
  const caching_savings = inputCostAfterModel * i.shared_prefix_share * 0.9;

  // 3. Batch API: ~50% off the batchable share of what remains
  const batch_savings = (costAfterModel - caching_savings) * i.batchable_share * 0.5;

  const monthly_savings = downgrade_savings + caching_savings + batch_savings;

  return {
    current_monthly_cost: currentCost,
    optimised_monthly_cost: Math.max(0, currentCost - monthly_savings),
    monthly_savings,
    annual_savings: monthly_savings * 12,
    downgrade_savings,
    caching_savings,
    batch_savings,
    current_model: current.label,
    recommended_model: recommended.label,
    recommended_provider: recommended.provider,
    reason:
      recommended.id === current.id
        ? "No cheaper model meets your quality requirement."
        : `${recommended.label} is the cheapest model that meets your quality requirement.`,
  };
};