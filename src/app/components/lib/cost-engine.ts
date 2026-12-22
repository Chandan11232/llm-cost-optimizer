export const calculateCurrentCost = (inputs: { requests_per_month: number; input_tokens_per_request: number; output_tokens_per_request: number; current_provider: string }) => {
  const { requests_per_month, input_tokens_per_request, output_tokens_per_request, current_provider } = inputs;
  const inputPrice = 5;
  const outputPrice = 15;
  const monthlyInputCost = (requests_per_month * input_tokens_per_request * inputPrice) / 1_000_000;
  const monthlyOutputCost = (requests_per_month * output_tokens_per_request * outputPrice) / 1_000_000;
  return monthlyInputCost + monthlyOutputCost;
};

export const optimizeCost = (inputs: { requests_per_month: number; input_tokens_per_request: number; output_tokens_per_request: number; task_type: string; quality_requirement: string; current_model: string; shared_prefix_share: number; batchable_share: number }) => {
  const { requests_per_month, input_tokens_per_request, output_tokens_per_request, task_type, quality_requirement, current_model } = inputs;
  const shared_prefix_share = inputs.shared_prefix_share || 0;
  const batchable_share = inputs.batchable_share || 0;
  const currentCost = calculateCurrentCost({
    requests_per_month,
    input_tokens_per_request,
    output_tokens_per_request,
    current_provider: "openai"
  });
  const downgrade_savings = 0;
  const caching_savings = (currentCost * shared_prefix_share * 0.1);
  const batch_savings = (currentCost * batchable_share * 0.5);
  const committed_savings = currentCost * 0.2;
  const recommended_model = current_model; // placeholder
  const quality_tier = "frontier";
  const monthly_savings = downgrade_savings + caching_savings + batch_savings;
  const annual_savings = monthly_savings * 12;
  const optimised_monthly_cost = currentCost - monthly_savings;
  
  return {
    lineId: "test-1",
    current_monthly_cost: currentCost,
    optimised_monthly_cost: Math.max(0, optimised_monthly_cost),
    monthly_savings,
    annual_savings,
    downgrade_savings,
    caching_savings,
    batch_savings,
    routing_savings: 0,
    committed_savings,
    recommended_model,
    recommended_provider: "openai",
    quality_tier,
    reason: "Test placeholder",
    downgrade_from: current_model,
    downgrade_to: recommended_model,
    cached_input_tokens: 0,
    batchable_input_tokens: 0,
    routable_input_tokens: 0,
  };
};
