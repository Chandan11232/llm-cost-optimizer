# Build Log: LLM Cost Optimizer

## Overview
This project is a Next.js-based web application designed to help LLM users estimate their monthly spending and identify cost-saving opportunities through model selection, prompt caching, and batch API usage.

## Phase 1: Project Initialization
- **Date**: Initial setup
- **Framework**: Created a new Next.js project using `create-next-app` with TypeScript and Tailwind CSS
- **Goal**: Build a tool that calculates LLM costs based on usage patterns and recommends optimization strategies

## Phase 2: Core Cost Engine Development
- **File created**: `src/lib/cost-engine.ts`
- **Key components designed**:
  - `ModelInfo` type with id, provider, label, inputPrice, outputPrice, and tier
  - Pre-defined model catalogue (GPT-4o, GPT-4o-mini, Claude Sonnet, Claude Haiku, Gemini Pro, Gemini Flash)
  - `Inputs` type capturing: requests per month, tokens per request, current model, quality requirement, shared prefix share, and batchable share
  - `costFor()` function: Computes monthly cost given a model and inputs
  - `optimizeCost()` function: Implements three-tier optimization:
    1. **Model downgrade**: Finds cheapest model meeting quality requirements
    2. **Prompt caching**: Applies ~90% discount on cached prefix share of input tokens
    3. **Batch API**: Applies ~50% discount on batchable share

## Phase 3: Frontend Development
- **File created**: `src/app/page.tsx`
- **UI components built**:
  - Form inputs for all optimization parameters
  - Model selection dropdown with all six models
  - Quality requirement toggle (frontier vs. small models)
  - Real-time cost calculation display
  - Breakdown of savings by category (model change, caching, batching)
  - "Parse description" button to auto-fill parameters from natural language

## Phase 4: Description Parsing API
- **File created**: `src/app/api/parse-description` (route handler)
- **Purpose**: Use an LLM to extract usage parameters from a natural language description
- **Integration**: Calls an external LLM API to parse workload description and return shared_prefix_share and batchable_share estimates

## Phase 5: Styling and Polish
- **Tailwind CSS configurations** for custom color scheme (dark mode compatible: gray-900 background, white text, amber/amber-600 accents)
- **Responsive design** working from mobile to desktop (sm:grid-cols-2)
- **Visual feedback**: Notes area for parsing results, disabled states, proper form labeling

## Phase 6: Testing and Quality Assurance
- **Jest configuration** set up for unit testing
- **Test coverage** focused on `cost-engine.ts` functions:
  - Basic cost calculation
  - Model downgrade logic under different quality requirements
  - Caching and batching savings calculations
  - Edge cases (zero tokens, 100% shared prefix, 100% batchable)

## Phase 7: Deployment Preparation
- **Vercel configuration** via `next.config.ts`
- **Environment variables** configured via `.env.local`
- **Build tested**: `next build` completes successfully
- **Static export** ready for Vercel deployment

## Key Optimizations Implemented
1. **Model downgrade**: Switches from frontier to small models when quality requirement permits, saving up to 90%+ on input/output prices
2. **Prompt caching**: Exploits shared prefix in prompts (e.g., system prompts, repeated instructions) for ~90% savings on that portion
3. **Batch API**: Achieves ~50% savings on batchable portion of workloads

## Current Status
- ✅ Core cost engine implemented
- ✅ Full frontend with interactive form
- ✅ Real-time cost calculation and savings breakdown
- ✅ Description parsing integration
- ✅ Dark-mode compatible styling
- ✅ Unit tests configured
- 🚧 Ready for deployment