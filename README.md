# React + TypeScript Frontend Assignments (FE-SDE1)

A unified frontend workspace featuring four interactive React & TypeScript case studies, built with **Vite**, **shadcn/ui**, **TanStack Table**, **React Hook Form**, **Zod**, and **Sonner**. Navigation is powered by a collapsible `AppSidebar` that preserves each assignment's state when switching between views.

> **Note:** All data and workflows run purely in client-side memory. No backend server, database, or environment variables (`.env`) are required.

---

## Assignments Breakdown (1–4)

### 1. Assignment A — Trip Feedback UI
- Feedback form built with shadcn/ui `<Form>` (`react-hook-form` + `zod`)
- Keyboard-accessible 5-star rating control and Yes/No on-time toggle
- 200-character comment limit with live counter and duplicate-submission guard
- `<AlertDialog>` confirmation modal before committing a rating
- `sonner` toast notifications on submit/errors
- Transport Manager driver aggregates `<DataTable>` with expandable submission rows and low-rating (`< 3.5`) filter

### 2. Assignment B — Interactive Bus Seat Grid
- 5×8 seat grid (40 seats total) with non-color cues (checkmark, lock, open border) for accessibility
- 300 ms double-click guard to prevent accidental rapid toggling
- Occupancy zone indicator chip (`≤ 60%` Green, `> 60–90%` Yellow, `> 90%` Red)
- Full-bus booking block (`> 99.5%`) with a dismissible alert banner
- Single-source-of-truth legend mirroring the exact seat styles
- Scrollable **My Seats** summary panel with per-seat cancel and **Clear All**

### 3. Assignment C — Alert Console
- 60 generated alerts (including `AL-042`) displayed in a reusable `<DataTable>` with fixed headers/filters and scrollable rows
- 3 AND-combined dropdown filters (`status`, `severity`, `source`) with live match count and **Clear filters**
- Inline `Resolve` action link on `OPEN` and `ESCALATED` rows that focuses the resolution note input
- Detail panel with color-coded history timeline dots and a `RESOLVED? pending` indicator
- Required resolution note validation with an 800 ms simulated save and loading spinner
- Toggleable 20% simulated failure mode with **optimistic UI rollback** and error toast

### 4. Assignment D — Visitor Registration Wizard
- 3-step registration wizard using shadcn/ui `<Form>` + `zod` with per-step validation (`name >= 3` chars, optional `+91` + 10-digit phone regex)
- Searchable host employee picker with a `"no hosts found"` empty state
- Step 3 read-only review with per-section **Edit** links that jump back while preserving all entered data
- Strict state-machine status board (`PENDING → APPROVED / DENIED`, `APPROVED → CHECKED_IN → CHECKED_OUT`)
- Live filter tabs (`All / Pending / On premises`) with dynamic counts

---

## Tech Stack

- **Framework:** React, TypeScript, Vite
- **UI Library:** [shadcn/ui](https://ui.shadcn.com/) (`Sidebar`, `Form`, `Table`, `AlertDialog`, `Sonner`)
- **Data Tables:** `@tanstack/react-table` via a shared `<DataTable />` wrapper
- **Forms & Validation:** `react-hook-form`, `zod`, `@hookform/resolvers`
- **Icons & Notifications:** `lucide-react`, `sonner`
- **Package Manager:** `pnpm` (or `npm` as a fallback)

---

## Prerequisites

Before running this project locally, make sure you have:

- **Git** installed
- **Node.js** (v18 or higher recommended) — check with `node -v`
- **pnpm** (recommended) — check with `pnpm -v`

If `pnpm` is not installed, install it globally:

```bash
npm install -g pnpm

## Local Setup & Run
- Clone repo
- Install the dependencies using `pnpm i / pnpm install`
- Run the project using pnpm dev
