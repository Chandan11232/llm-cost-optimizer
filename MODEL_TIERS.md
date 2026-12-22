# Model Tiers: LLM Cost Optimizer

## Overview
This project categorizes LLM models into two tiers based on capability and pricing: "frontier" and "small". The tier system is central to the optimization logic - it determines which models are accessible based on the user's quality requirement setting.

## Tier Definitions

### Tier 1: Frontier
**Description**: Highest-capability models with maximum intelligence, complexity handling, and reasoning performance.

**Characteristics**:
- Best performance on complex, open-ended tasks
- Larger context windows (typically 100K+ tokens)
- More nuanced understanding and generation
- Higher price point

**Models in this tier**:
| Model | Provider | Input Price (per 1M tokens) | Output Price (per 1M tokens) |
|---|---|---|---|
| gpt-4o | OpenAI | $2.50 | $10.00 |
| claude-sonnet-3.5 | Anthropic | $3.00 | $15.00 |
| gemini-1.5-pro | Google | $1.25 | $10.00 |

**Use cases**:
- Complex reasoning and analysis
- Creative writing and content creation
- Coding tasks requiring deep understanding
- Multi-step problem solving
- Scenarios where quality cannot be compromised

---

### Tier 2: Small
**Description**: Cost-optimized models that sacrifice some capability for significant price reductions.

**Characteristics**:
- Good performance on well-defined, routine tasks
- Smaller context windows (typically 32K-100K tokens)
- May struggle with highly complex or novel problems
- significantly lower price point (70-95% cheaper than frontier)

**Models in this tier**:
| Model | Provider | Input Price (per 1M tokens) | Output Price (per 1M tokens) |
|---|---|---|---|
| gpt-4o-mini | OpenAI | $0.15 | $0.60 |
| claude-haiku-3.5 | Anthropic | $0.80 | $4.00 |
| gemini-1.5-flash | Google | $0.10 | $0.40 |

**Use cases**:
- High-volume, routine tasks
- Simple classification or extraction
- Summarization of structured content
- Code completion for well-known patterns
- Scenarios where cost is the primary constraint

---

## Tier Logic in `optimizeCost()`

The `quality_requirement` input drives which models are considered "allowed" during optimization:

### `quality_requirement = "must_stay_frontier"`
**Behavior**:
- Filters MODELS to only those with `tier === "frontier"`
- Finds the cheapest frontier model for the given inputs
- If current model is already the cheapest frontier, recommends no change
- If current model is small, will downgrade to cheapest frontier (this seems counter-intuitive but matches the code)

**Code path** (cost-engine.ts lines 42-44):
```typescript
const allowed = MODELS.filter((m) =>
  i.quality_requirement === "small_ok" ? true : m.tier === "frontier"
);
```

**Example**: User on gpt-4o-mini with "must_stay_frontier":
- Allowed models: gpt-4o, claude-sonnet, gemini-1.5-pro
- Cheapest: gpt-4o at $2.50/1M input
- Recommendation: Upgrade to gpt-4o (more expensive but meets quality requirement)
- Reason: "No cheaper model meets your quality requirement."

---

### `quality_requirement = "small_ok"`
**Behavior**:
- ALL models are allowed (both frontier and small)
- Finds the absolute cheapest model regardless of tier
- May recommend downgrading from frontier to small

**Code path** (cost-engine.ts lines 42-44):
```typescript
const allowed = MODELS.filter((m) =>
  i.quality_requirement === "small_ok" ? true : m.tier === "frontier"
);
```

**Example**: User on gpt-4o with "small_ok":
- Allowed models: ALL 6 models
- Cheapest: gemini-1.5-flash at $0.10/1M input
- Recommendation: Downgrade to gemini-1.5-flash
- Reason: "Gemini Flash is the cheapest model that meets your quality requirement."

**Example**: User on claude-haiku with "small_ok":
- Allowed models: ALL 6 models  
- Cheapest: gemini-1.5-flash at $0.10/1M input
- Recommendation: Downgrade to gemini-1.5-flash
- May save significant cost but with potential quality tradeoff

---

## Tier Comparison Summary

| Aspect | Frontier | Small |
|---|---|---|
| **Price ratio** | 1.0x (baseline) | ~0.10-0.15x (85-90% cheaper) |
| **Typical use** | Complex, variable tasks | Routine, high-volume tasks |
| **Quality impact** | Higher capability, consistency | Good for predictable inputs |
| **Risk of downgrade** | Low | May miss nuances, handle less complex queries |
| **Best for** | Critical workloads, variable inputs | Predictable, high-throughput workloads |

---

## Optimization Scenarios

### Scenario 1: High-quality requirement, current model is frontier
```
Current: gpt-4o ($2.50 input / $10.00 output)
Quality: must_stay_frontier
Result: No change recommended
Savings: $0
Reason: Current model already meets quality requirement and is cheapest frontier option
```

### Scenario 2: Low-quality requirement, current model is frontier
```
Current: gpt-4o ($2.50 input / $10.00 output)
Quality: small_ok
Result: Downgrade to gemini-1.5-flash ($0.10 input / $4.00 output)
Savings: ~96% on input, ~60% on output
Reason: Gemini Flash is cheapest model meeting quality requirement
```

### Scenario 3: Low-quality requirement, current model is small
```
Current: gpt-4o-mini ($0.15 input / $0.60 output)
Quality: small_ok
Result: Possible downgrade to gemini-1.5-flash ($0.10 input / $0.40 output)
Savings: ~33% on input, ~33% on output
Reason: Gemini Flash is slightly cheaper than current model
```

### Scenario 4: Mixed quality requirement, transitioning from small to frontier
```
Current: claude-haiku ($0.80 input / $4.00 output)
Quality: must_stay_frontier
Result: Upgrade to cheapest frontier (likely gpt-4o at $2.50 input / $10.00 output)
Savings: $0 (must upgrade)
Reason: Quality requirement prohibits staying with small model
Note: User pays more for frontier capability
```

---

## Tier Decision Framework

### When to stay on frontier:
- [ ] Tasks require complex reasoning
- [ ] Inputs are variable/unpredictable
- [ ] Previous experiences with small models were unsatisfactory
- [ ] Cost is important but quality is non-negotiable
- [ ] Working with unfamiliar domains

### When to downgrade to small:
- [ ] Tasks are well-defined and routine
- [ ] Inputs are consistent and predictable
- [ ] Current costs are prohibitive at scale
- [ ] Quality requirements can be relaxed
- [ ] Working with familiar, structured content

### Hybrid approach (this app's value proposition):
1. Start with current model and quality requirement
2. Run optimization to see potential savings
3. If savings are significant and quality requirement allows, downgrade
4. Apply prompt caching and batching on top of model choice
5. Observe actual vs. predicted savings over time