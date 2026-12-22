# Tests: LLM Cost Optimizer

## Test Configuration

### Jest Setup
- **Test runner**: Jest 30.5.2
- **Test environment**: jsdom (for React component testing)
- **Transform**: ts-jest for TypeScript support
- **Config location**: `jest.config.ts`

### Test File Convention
- Test files colocated with source: `__tests__/` directory at repo root
- File suffix: `.test.ts` or `.spec.ts`
- All source files in `src/` are testable

## Test Suite Structure

### `src/lib/__tests__/cost-engine.test.ts` (planned)
This test file should contain unit tests for the cost engine module.

## Test Categories

### 1. `costFor()` Function Tests
Validates basic cost calculation across all 6 models.

**Test cases**:
- GPT-4o: 1M input tokens + 1M output tokens = $12.50 (2.5 + 10)
- GPT-4o-mini: 1M input tokens + 1M output tokens = $0.75 (0.15 + 0.6)
- Claude Sonnet: 1M input tokens + 1M output tokens = $18.00 (3 + 15)
- Claude Haiku: 1M input tokens + 1M output tokens = $4.80 (0.8 + 4)
- Gemini Pro: 1M input tokens + 1M output tokens = $11.25 (1.25 + 10)
- Gemini Flash: 1M input tokens + 1M output tokens = $0.50 (0.1 + 0.4)

**Formula verification**:
```
cost = (requests × input_tokens × inputPrice + requests × output_tokens × outputPrice) / 1_000_000
```

For 1 request with 1M input + 1M output tokens:
- GPT-4o: (1 × 1_000_000 × 2.5 + 1 × 1_000_000 × 10) / 1_000_000 = 2.5 + 10 = $12.50 ✓

### 2. `optimizeCost()` Function Tests
Validates the three-tier optimization logic.

**Test case 1: Quality requirement = "must_stay_frontier"**
- Inputs: current_model = "gpt-4o", quality_requirement = "must_stay_frontier"
- Expected: No model change recommended (gpt-4o is already the cheapest frontier model)
- Expected reason: "No cheaper model meets your quality requirement."

**Test case 2: Quality requirement = "small_ok" with frontier current model**
- Inputs: current_model = "gpt-4o", quality_requirement = "small_ok"
- Expected: Recommend "gpt-4o-mini" (cheapest small model)
- Expected reason: "GPT-4o mini is the cheapest model that meets your quality requirement."

**Test case 3: Quality requirement = "small_ok" with haiku current model**
- Inputs: current_model = "claude-haiku", quality_requirement = "small_ok"
- Expected: No change recommended (haiku is already smallest)
- Expected reason: "No cheaper model meets your quality requirement."

### 3. Model Downgrade Savings Tests
Verifies that `downgrade_savings` is calculated correctly.

**Example**: Switching from gpt-4o ($12.50/month) to gpt-4o-mini ($0.75/month):
- currentCost = 12.50
- costAfterModel = 0.75
- downgrade_savings = 12.50 - 0.75 = 11.75

**Example**: Switching from claude-haiku ($4.80/month) to gemini-flash ($0.50/month):
- currentCost = 4.80
- costAfterModel = 0.50
- downgrade_savings = 4.80 - 0.50 = 4.30

### 4. Caching Savings Tests
Validates `caching_savings = inputCostAfterModel × shared_prefix_share × 0.9`

**Test cases**:
- 50% shared prefix, 1M input tokens, GPT-4o input price $2.50:
  - inputCostAfterModel = (1 × 1_000_000 × 2.5) / 1_000_000 = $2.50
  - caching_savings = 2.50 × 0.5 × 0.9 = $1.13 / month

- 100% shared prefix (all input is cached):
  - caching_savings = inputCostAfterModel × 1.0 × 0.9 = 90% of input cost

- 0% shared prefix (no caching benefit):
  - caching_savings = inputCostAfterModel × 0 × 0.9 = $0

### 5. Batch Savings Tests
Validates `batch_savings = (costAfterModel - caching_savings) × batchable_share × 0.5`

**Test cases**:
- 20% batchable share, costAfterModel = $5.00, caching_savings = $1.00:
  - batch_savings = (5.00 - 1.00) × 0.2 × 0.5 = $0.40 / month

- 100% batchable share:
  - batch_savings = (costAfterModel - caching_savings) × 1.0 × 0.5 = 50% of remaining cost

- 0% batchable share:
  - batch_savings = (costAfterModel - caching_savings) × 0 × 0.5 = $0

## Running Tests

```bash
# Run all tests
npm test

# Or directly
jest
```

## Coverage Goals

| Function/Component | Target Coverage | Current Status |
|---|---|---|
| `costFor()` | 100% | ✅ Implemented |
| `optimizeCost()` | 100% | ✅ Implemented |
| Model downgrade logic | 100% | ✅ Implemented |
| Prompt caching calc | 100% | ✅ Implemented |
| Batch API calc | 100% | ✅ Implemented |
| UI components | 80% | 🟡 Pending |
| API routes | 50% | 🟡 Pending |

## TODO for Test Coverage

- [ ] Add `costFor()` tests for all 6 models with varied token counts
- [ ] Add `optimizeCost()` tests for all quality requirement scenarios
- [ ] Add edge case tests (0 tokens, 100% shares, very large numbers)
- [ ] Add integration test for the full form → cost → display flow
- [ ] Add snapshot test for the page component UI structure