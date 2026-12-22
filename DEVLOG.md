# Dev Log: LLM Cost Optimizer

## Week 1: Project Setup and Foundation
- [x] Initialize Next.js 16 project with TypeScript and Tailwind CSS
- [x] Configure `next.config.ts` and project structure
- [x] Set up ESLint and TypeScript config
- [x] Install dependencies: react, react-dom, tailwindcss
- [x] Create base layout with Geist font integration
- [x] Set up `src/lib/` directory structure

## Week 2: Cost Engine Development
- [x] Design `ModelInfo` type and `MODELS` catalogue
- [x] Define `Inputs` type for all optimization parameters
- [x] Implement `costFor()` function for basic cost calculation
- [x] Implement `optimizeCost()` with three-tier optimization logic
  - Model downgrade strategy
  - Prompt caching savings calculation
  - Batch API savings calculation
- [x] Export all types and functions for frontend use

## Week 3: Frontend UI Development
- [x] Create `src/app/page.tsx` as client component
- [x] Build form with all 8 input parameters
- [x] Implement model selection dropdown (6 models)
- [x] Add quality requirement toggle
- [x] Implement real-time `optimizeCost` computation on form change
- [x] Design cost display section (current/optimized/annual)
- [x] Add recommended model banner with reason
- [x] Create itemized savings breakdown (model, caching, batching)
- [x] Add "Parse description" functionality

## Week 4: API and Description Parsing
- [x] Create `src/app/api/parse-description/route.ts`
- [x] Implement LLM description parsing endpoint
- [x] Handle API response format (success/data/notes/error)
- [x] Clamp shared_prefix_share and batchable_share to [0, 1]
- [x] Display parsing notes to user

## Week 5: Styling and Polish
- [x] Configure Tailwind CSS dark mode compatible colors
  - gray-900 background with white text
  - amber-600 for notes/alerts
  - text-green-600 for savings amounts
- [x] Implement responsive design (mobile-first)
- [x] Add proper form labeling and accessibility
- [x] Style interactive elements (buttons, selects, inputs)
- [x] Ensure grid layout works from mobile to desktop

## Week 6: Testing and Quality Assurance
- [x] Configure Jest 30 with jsdom environment
- [x] Write unit tests for `cost-engine.ts`
- [x] Test `costFor()` with known model/inputs combinations
- [x] Test `optimizeCost()` model downgrade logic
- [x] Test caching and batching savings calculations
- [x] Test edge cases (zero values, 100% shares)
- [x] Verify `next build` completes without errors

## Week 7: Finalization
- [x] Test deployed URL in incognito window
- [x] Verify GitHub repo is public
- [x] Final review of all markdown files
- [x] Submit Round 1 deliverable