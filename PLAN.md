# PLAN.md

## Purpose

This file turns large requests into an implementation sequence for the `BlackRidge AI` app before major coding work starts.

Use it as the project-local equivalent of “plan mode”.

## Current Product Goal

Build a modern, responsive AI consultancy platform that:

- explains business AI upgrades clearly
- gives local businesses a useful audit flow
- supports signup/login and a client portal
- lets a client choose a plan and start billing through Square
- evolves from prototype workflows into real managed automation systems

## Constraints

- Keep the current stack:
  - `React + Vite`
  - `Tailwind CSS`
  - `Supabase`
  - `Square`
- Maintain mobile responsiveness.
- Keep components and logic moving toward a modular structure.
- Keep the sales language outcome-focused and local-business friendly.

## Active Roadmap

### Phase 1: Stabilize Billing

- Ensure plan names and pricing in the app match Supabase and Square.
- Make trial language match real Square subscription behavior.
- Finish the Square hosted checkout path for recurring billing.
- Add a public webhook URL and sync Square subscription events back into Supabase.

### Phase 2: Refactor The App Structure

- Extract landing-page sections from `src/App.jsx`.
- Extract portal views into focused components.
- Extract billing helpers and audit helpers into separate modules.
- Reduce the blast radius of future edits.

### Phase 3: Make Core Tools Truly Sellable

- Scheduling and missed-call recovery:
  - connect to a real calendar/workflow path
- Customer response assistant:
  - move from placeholder responses toward real AI-assisted replies
- Lead follow-up:
  - connect to actual messaging/voice infrastructure
- KPI/dashboard:
  - make metrics reflect real operational events

### Phase 4: Improve Sales Conversion

- Make the AI audit funnel push to:
  - signup
  - trial
  - matching plans
- Add clearer package comparisons and implementation framing.
- Keep every high-intent path ending in a real next step.

## Definition Of Done For Large Features

Before marking a feature complete, verify:

- `UI`: the path exists and is understandable
- `Data`: Supabase reads/writes are correct
- `Billing`: plan/trial/payment wording matches actual behavior
- `Flow`: the feature leads to a concrete next action
- `Docs`: setup and implementation notes are updated if needed

## Immediate Next Good Tasks

1. Connect Square webhook to a public URL and store the webhook signature key.
2. Align app trial wording with the real Square phase behavior.
3. Split `ClientPortal` and billing logic out of `src/App.jsx`.
4. Replace the remaining “prototype-feeling” views with more production-like flows.
