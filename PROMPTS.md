# Prompts: LLM Cost Optimizer

## Prompt Engineering for Cost Optimization

This document captures the prompt strategies used in the LLM Cost Optimizer application, particularly the "Parse description" feature that automatically extracts usage parameters from natural language workload descriptions.

## Prompt Strategies Used

### 1. Description Parsing Prompt
**Purpose**: Extract structured usage parameters from a natural language description of an LLM workload.

**Prompt template** (used in `src/app/api/parse-description/route.ts`):
```
You are an LLM usage analyst. Given the following description of an LLM workload, 
estimate the following parameters:

1. shared_prefix_share: What fraction of input tokens are shared across requests (e.g., 
   system prompts, repeated instructions, chat history)? Return a number from 0 to 1.
   - 0 means no shared prefix (every request has unique input)
   - 1 means 100% of input tokens are shared across all requests
   - Typical values: 0.3-0.7 for chatbots with system prompts, 0.1-0.3 for diverse queries

2. batchable_share: What fraction of requests could be batched together for the Batch API? 
   Return a number from 0 to 1.
   - 0 means no requests can be batched
   - 1 means all requests can be batched
   - Typical values: 0.1-0.5 for independent requests, 0.5-0.8 for parallelizable workloads

3. notes: Any relevant observations about the workload (optional).

Workload description: {description}

Return JSON with keys: shared_prefix_share, batchable_share, notes (optional).
```

**Implementation** (page.tsx lines 30-47):
```typescript
async function parse() {
    const res = await fetch("/api/parse-description", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description }),
    });
    const json = await res.json();
    if (json.success && json.data) {
      const clamp = (n: number) => Math.min(1, Math.max(0, Number(n) || 0));
      setForm((f) => ({
        ...f,
        ...json.data,
        shared_prefix_share: clamp(json.data.shared_prefix_share),
        batchable_share: clamp(json.data.batchable_share),
      }));
    }
    setNote(json.notes?.[0] ?? json.error ?? "");
  }
```

### 2. Cost Calculation Prompt (internal)
**Purpose**: Not a user-facing prompt, but the system prompt embedded in the cost engine's optimization logic.

**Three optimization prompts** (embodied in `optimizeCost()` function):

#### A. Model Downgrade Prompt
```
Find the cheapest model that meets the user's quality requirement.

Given:
- Current model: {current_model_label}
- Quality requirement: {quality_requirement}
- Available models: {all_models_with_prices}

Logic:
1. If quality_requirement === "small_ok": all models are allowed
2. If quality_requirement === "must_stay_frontier": only frontier models are allowed
3. From allowed models, select the one with minimum costFor() result
4. If cheapest allowed model costs less than current: recommend downgrade
5. Otherwise: keep current model, explain why
```

#### B. Caching Savings Prompt
```
Calculate savings from prompt caching.

Given:
- After model selection, we have {recommended_model} with inputPrice {inputPrice}
- User estimates {shared_prefix_share} of input tokens are shared across requests
- Prompt caching provides ~90% discount on the cached portion

Formula:
- inputCostAfterModel = (requests × input_tokens × recommended.inputPrice) / 1_000_000
- caching_savings = inputCostAfterModel × shared_prefix_share × 0.9
- Result: monthly savings from caching alone
```

#### C. Batch API Savings Prompt
```
Calculate savings from batch API usage.

Given:
- After model and caching optimization, remaining cost is {costAfterModel - caching_savings}
- User estimates {batchable_share} of requests are batchable
- Batch API provides ~50% discount on batchable portion

Formula:
- batch_savings = (costAfterModel - caching_savings) × batchable_share × 0.5
- Result: monthly savings from batching alone
```

---

## Prompt Design Principles

### 1. Clear Output Format
All prompts expect structured JSON output, not free-form text. This makes parsing reliable and deterministic.

### 2. Range Specifications
Prompts explicitly specify valid ranges (0 to 1 for shares) to prevent out-of-bound values.

### 3. Typical Value Ranges
Prompts include "typical values" to guide the LLM toward reasonable estimates for common workload types.

### 4. Optional Fields
The `notes` field is optional, allowing the LLM to omit it if there's nothing meaningful to say, rather than forcing a generic comment.

### 5. Context Provision
Prompts include:
- The actual workload description
- Clear parameter definitions
- Valid range explanations
- JSON format specification

---

## Prompt History & Evolution

### Initial Version (Week 3)
- Basic description-to-parameters mapping
- No clamping of values
- No notes field
- LLM often returned values outside [0, 1] range

### Improved Version (Week 4)
- Added `clamp()` function in TypeScript to constrain values
- Added `notes` field for error/observation messages
- Explicit range specifications in prompt
- Better error handling for API failures

### Current Version (Week 6)
- Clamped shared_prefix_share and batchable_share to [0, 1]
- Descriptive notes (parsing success/failure reasons)
- Fallback to current form values if API fails
- Visual feedback to user via `note` state

---

## Prompt Examples

### Example 1: Chatbot Workload
```
Workload description: "A customer support chatbot handling 100k chats per month. 
Each chat has ~2000 input tokens (including system prompt of 500 tokens that repeats 
across all chats) and ~400 output tokens. The chatbot uses a system prompt for 
instructions and context."

Expected output:
{
  "shared_prefix_share": 0.25,  // System prompt represents ~25% of input tokens
  "batchable_share": 0.30,       // ~30% of chats could be batched (similar topics)
  "notes": "System prompt repeated across all chats; some chats have similar topics"
}
```

### Example 2: Content Generation Workload
```
Workload description: "Monthly newsletter generation. 50 newsletters per month. 
Each newsletter has 3000 input tokens (research + outline + constraints) and 
2000 output tokens. Each newsletter is unique - no shared prefixes between issues."

Expected output:
{
  "shared_prefix_share": 0.05,  // Very little sharing across unique newsletters
  "batchable_share": 0.10,      // Minor batching possible for formatting steps
  "notes": "Each newsletter is unique; minimal shared prefixes; limited batching opportunities"
}
```

### Example 3: Code Assistance Workload
```
Workload description: "AI code completion assistant for a development team. 
Developers submit ~500 code completion requests per month. Each request has 
~1000 input tokens (context code + prompt) and ~300 output tokens (completed code).
Some context overlap exists between requests from same developer."

Expected output:
{
  "shared_prefix_share": 0.15,  // Some shared context within same developer's requests
  "batchable_share": 0.40,      // ~40% of requests could be batched (parallel completions)
  "notes": "Some context overlap within developer sessions; parallelizable workload"
}
```

---

## Prompt Integration Flow

```
User types description
    ↓
["Parse description" button clicked]
    ↓
POST /api/parse-description with {description}
    ↓
Route handler runs LLM with prompt template
    ↓
JSON response: {shared_prefix_share, batchable_share, notes?}
    ↓
clamp() both share values to [0, 1]
    ↓
Update form state with parsed values
    ↓
optimizeCost() recalculates costs with new parameters
    ↓
UI updates: cost displays change
    ↓
User sees optimized cost and savings breakdown
```

---

## Future Prompt Enhancements

### Planned improvements:
- [ ] Few-shot examples in prompt (provide 2-3 examples within the prompt)
- [ ] Provider-specific prompting (different prompts for OpenAI vs. Anthropic vs. Google)
- [ ] Usage pattern detection (auto-detect workload type from description keywords)
- [] Confidence scoring (LLM indicates how sure it is about each estimate)
- [] Parameter validation (LLM validates its own output against constraints)
- [] Fallback heuristics (if LLM fails, use rule-based estimation from description keywords)