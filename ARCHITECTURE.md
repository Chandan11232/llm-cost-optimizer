# Architecture: LLM Cost Optimizer

## Overview
A Next.js 14 application with App Router that helps users calculate and optimize their LLM spending. The system is architected as a full-stack TypeScript application with a clean separation between the cost optimization engine and the user interface.

## Tech Stack
- **Framework**: Next.js 16.5.3 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4.3.3
- **Runtime**: Node.js with React 19
- **Testing**: Jest 30 with JSDOM environment

## Directory Structure
```
src/
├── app/                    # Next.js App Router pages and routes
│   ├── api/                # API route handlers
│   ├── layout.tsx          # Root layout with Geist font integration
│   └── page.tsx            # Home page with cost optimizer UI
├── lib/
│   └── cost-engine.ts      # Core optimization logic
├── types/                  # Type type definitions (if separate)
└── globals.css             # Global Tailwind styles
```

## Core Components

### Cost Engine (`src/lib/cost-engine.ts`)
The heart of the application. Exports:
- **`Tier`**: Enum-like union type `"frontier"` | `"small"`
- **`ModelInfo`**: Interface with fields `id`, `provider`, `label`, `inputPrice`, `outputPrice`, `tier`
- **`MODELS`**: Constant array of 6 pre-configured models spanning two providers (OpenAI, Anthropic, Google) and two tiers (frontier, small)
- **`Inputs`**: Interface capturing all optimization parameters:
  - `requests_per_month`: number
  - `input_tokens_per_request`: number
  - `output_tokens_per_request`: number
  - `current_model`: string (references MODELS[id])
  - `quality_requirement`: "must_stay_frontier" | "small_ok"
  - `shared_prefix_share`: number (0-1)
  - `batchable_share`: number (0-1)
- **`costFor(model, inputs)`**: Calculates monthly cost = (requests × input_tokens × inputPrice + requests × output_tokens × outputPrice) / 1,000,000
- **`optimizeCost(inputs)`**: Three-step optimization returning current cost, optimized cost, savings breakdown, and recommendations

### Three Optimization Strategies
1. **Model Downgrade** (`optimizeCost` lines 37-48)
   - Filters models by quality requirement
   - Selects cheapest allowed model
   - Compares against current model cost
   - Returns downgrade savings if a cheaper model is found

2. **Prompt Caching** (`optimizeCost` lines 50-53)
   - Applies 90% discount on the shared prefix share of input tokens
   - Computed after model selection is determined
   - Savings = inputCostAfterModel × shared_prefix_share × 0.9

3. **Batch API** (`optimizeCost` lines 55-56)
   - Applies 50% discount on the batchable share of remaining cost after caching
   - Savings = (costAfterModel - caching_savings) × batchable_share × 0.5

### API Routes (`src/app/api/`)
- **`parse-description`**: POST endpoint that takes a natural language description and uses an LLM to extract usage parameters (shared_prefix_share, batchable_share). Returns parsed data and optional notes/errors.

### UI Layer (`src/app/page.tsx`)
- **Client component** (`"use client"`)
- **State management**: `useState` for form inputs, description, and parsing notes
- **Form fields**: All 8 optimization parameters with proper types
- **Display sections**:
  - Header: "LLM Cost Optimizer" tagline
  - Workload description textarea with parse button
  - Input parameter sliders/spinboxes
  - Cost summary card with current/optimized/annual savings
  - Recommendation banner showing recommended model + reason
  - Itemized savings breakdown (model change, caching, batching)

### Font Integration (`src/app/layout.tsx`)
- **Geist Sans**: Primary font from Vercel's font library
- **Geist Mono**: Monospace font for code/ui elements
- Both fonts loaded from Google Fonts via `next/font` for automatic optimization

## Data Flow
1. User fills in form parameters or uses "Parse description" button
2. `optimizeCost(form)` is called immediately on state update
3. Result object drives the display of current cost, optimized cost, and savings breakdown
4. Recommendation text explains the model change rationale
5. User can adjust parameters and see real-time updates

## Design Decisions
- **All prices in USD per 1M tokens** - industry standard pricing representation
- **Cost calculations divide by 1,000,000** to convert from per-token to per-Million-token pricing
- **Math.max(0, ...)** ensures optimized cost never goes negative
- **Clamp function** for shared_prefix_share and batchable_share from description parsing (clamped to [0, 1])
- **Dark-mode compatible Tailwind config** with gray-900 background on white text for readability
- **Responsive grid** - single column on mobile, two columns on sm+ screens