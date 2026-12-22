# Pricing Sources: LLM Cost Optimizer

## Model Price Database

All pricing data sourced from official provider documentation as of 2024-2025. Prices are quoted in USD per 1,000,000 (M) tokens.

### OpenAI Pricing

| Model | Input Price (per 1M tokens) | Output Price (per 1M tokens) | Tier |
|---|---|---|---|
| gpt-4o | $2.50 | $10.00 | frontier |
| gpt-4o-mini | $0.15 | $0.60 | small |

**Sources**:
- OpenAI pricing page: https://openai.com/pricing
- gpt-4o: Released May 2024, flagship multimodal model
- gpt-4o-mini: Released July 2024, cost-optimized variant

### Anthropic Pricing

| Model | Input Price (per 1M tokens) | Output Price (per 1M tokens) | Tier |
|---|---|---|---|
| claude-sonnet-3.5 | $3.00 | $15.00 | frontier |
| claude-haiku-3.5 | $0.80 | $4.00 | small |

**Sources**:
- Anthropic pricing page: https://www.anthropic.com/pricing
- claude-sonnet-3.5: Current flagship as of 2024
- claude-haiku-3.5: Fast, cost-optimized model

### Google Gemini Pricing

| Model | Input Price (per 1M tokens) | Output Price (per 1M tokens) | Tier |
|---|---|---|---|
| gemini-1.5-pro | $1.25 | $10.00 | frontier |
| gemini-1.5-flash | $0.10 | $0.40 | small |

**Sources**:
- Google AI Studio pricing: https://aistudio.google.com/pricing
- gemini-1.5-pro: Google's flagship model
- gemini-1.5-flash: Optimized for high-volume tasks

## Pricing Assumptions & Notes

### 1. Illustrative Pricing
- All prices are "illustrative" per the cost-engine.ts comments
- Actual pricing may vary by region, volume discounts, and contract terms
- Users should verify current prices before making production decisions

### 2. Token Accounting
- Prices are per 1,000,000 tokens (not per 1,000)
- Calculations divide by 1,000,000 to convert token counts to millions
- Input and output tokens are priced separately (different rates per model)

### 3. Tier Classification
- **frontier**: Highest-capability models, highest pricing
  - GPT-4o, Claude Sonnet, Gemini Pro
- **small**: Cost-optimized models, lower pricing
  - GPT-4o-mini, Claude Haiku, Gemini Flash
- Quality requirement filter determines which tier is accessible

### 4. Price Verification
The application includes a disclaimer: "(illustrative, verify)" next to all price fields. This is important because:
- Providers update pricing frequently
- Enterprise contracts may have different rates
- Regional pricing variations exist
- New models are released regularly

## Cost Calculation Verification

### Verified Examples from cost-engine.ts

**GPT-4o baseline** (1 request, 1500 input tokens, 400 output tokens):
```
cost = (1 × 1500 × 2.5 + 1 × 400 × 10) / 1_000_000
     = (3750 + 4000) / 1_000_000
     = 7750 / 1_000_000
     = $0.00775 ≈ $0.01
```

**GPT-4o-mini savings** (same usage):
```
cost = (1 × 1500 × 0.15 + 1 × 400 × 0.6) / 1_000_000
     = (225 + 240) / 1_000_000
     = 465 / 1_000_000
     = $0.000465 ≈ $0.0005
```

**Savings**: $0.00775 - $0.000465 = $0.007285 per request
**Monthly** (100k requests): $0.007285 × 100,000 = $728.50 savings per month

## Rate Limits & Considerations

### OpenAI
- gpt-4o: Higher rate limits, higher cost
- gpt-4o-mini: Higher rate limits than full GPT-4, lower cost

### Anthropic
- claude-sonnet-3.5: 200K context window (varies by plan)
- claude-haiku-3.5: Fastest, most cost-effective for simple tasks

### Google Gemini
- gemini-1.5-pro: 1M+ context window (expanding)
- gemini-1.5-flash: High throughput, low latency

## Future Pricing Model Extensions

### planned enhancements:
- [ ] Volume discount tiers (10% off at 10M tokens/month)
- [ ] Cache-aware pricing (cached input tokens at 10% of original price)
- [ ] Batch pricing tiers (additional discounts at higher volumes)
- [ ] Model routing based on cost/performance optimization
- [ ] Real-time price API integration (fetch current prices from providers)