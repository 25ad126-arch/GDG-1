# FestPilot AI – Autonomous College Fest Manager

An interactive, web-based AI management simulation game where an autonomous AI Event Manager plans, adapts, solves crises, and runs a 15-day college festival without human intervention.

## Features

- **15-Day Turn-Based Simulation Engine** (`src/engine/simulation.js`): Tracks Day (1–15), Available Budget, Crowd Hype (0–100%), Team Energy (0–100%), Remaining Deadlines, and Festival Status with full daily history.
- **8 Random Crisis Scenarios** (`src/engine/crises.js`):
  1. Main Sponsor Withdraws
  2. Sudden Heavy Rain
  3. Stage Equipment Failure
  4. Ticket Sales Decrease
  5. Team Member Burnout
  6. Food Vendor Cancellation
  7. Unexpected Expenses
  8. Sudden Increase in Crowd
- **Autonomous AI Event Manager** (`src/engine/aiAgent.js`):
  - Observes metrics, detects risks, evaluates candidate actions via multi-objective utility scoring, executes the optimal decision, and **learns from previous outcomes** by tuning its internal strategy weights (`budgetCaution`, `hypeDrive`, `teamCare`, `crisisReadiness`, `deadlineFocus`).
  - Strictly decoupled from UI/simulation state so an external LLM API (e.g., Gemini or OpenAI via FastAPI) can be plugged into `decideNextAction()` later.
- **Game Over & Victory Conditions**:
  - Immediate **Bankruptcy** if Budget hits `$0` or **Team Burnout** if Team Energy hits `0%`.
  - Complete **Final Performance Report** on Day 15 with Final Score, Grade (`S/A/B/C`), Crises Handled, and AI Decision recap.
- **Modern Dark Strategy UI**: Built with React, Tailwind CSS, Recharts, and Lucide icons, featuring Start / Pause / Resume / Step 1 Day / Restart controls, 1x–4x simulation speed, and 3 scenario presets.

## Getting Started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

### Production Build

```bash
npm run build
```
