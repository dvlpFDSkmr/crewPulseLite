# CrewPulse Lite

A full-stack employee onboarding and milestone tracking application built with **Next.js**, **TypeScript**, **Prisma**, and **PostgreSQL**. CrewPulse Lite enables organizations to structure employee onboarding into ordered stages and checkpoints, track real-time completion status, enforce deadlines, and prioritize focus tasks across teams.

---

## Features

- **Role-Based Workflow (`ADMIN` & `EMPLOYEE`):** Separate capabilities for managing onboarding templates and tracking personal onboarding progress.
- **Structured Onboarding Stages:** Organize onboarding into sequential phases (e.g., *Day 1*, *Week 1*, *Month 1*) with custom ordering.
- **Granular Checkpoints:** Define actionable tasks per stage with descriptions, display order, and unique stage-level constraints.
- **Real-Time Progress Tracking:** Monitor each employee's checkpoint status (`PENDING`, `OVERDUE`, `DONE`), deadlines, and completion timestamps.
- **Focus Mode:** Flag high-priority checkpoints (`isFocus`) so employees can zero in on immediate deliverables.
- **Full-Stack REST API:** Built-in Next.js API routes for managing users, stages, checkpoints, and user progress records with relational integrity.

---

## Tech Stack

- **Framework:** Next.js (Pages Router) & React
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma (`@prisma/adapter-pg`)
- **Styling:** Tailwind CSS

---

## Project Structure

```text
crewPulseLite/
└── crewpulse-lite/
    ├── prisma/
    │   ├── migrations/       # PostgreSQL migration history
    │   ├── schema.prisma     # Relational models (User, Stage, Checkpoint, UserProgress)
    │   └── seed.ts           # Database seed script with sample onboarding data
    ├── scripts/              # Database connection & health-check utilities
    ├── src/
    │   ├── components/       # UI components (dashboards, stage cards, progress controls)
    │   ├── lib/              # Prisma singleton client, validation & API helpers
    │   └── pages/
    │       ├── api/          # REST API endpoints (users, stages, checkpoints, progress)
    │       └── index.tsx     # Main application interface
    └── package.json
```

---

## Data Model

| Model | Purpose | Key Fields |
| :--- | :--- | :--- |
| **User** | Team members & admins | `id`, `name`, `email`, `role` (`ADMIN` \| `EMPLOYEE`) |
| **Stage** | Ordered onboarding phases | `id`, `name`, `order` |
| **Checkpoint** | Milestones within a stage | `id`, `title`, `description`, `order`, `stageId` |
| **UserProgress** | Per-user checkpoint state | `userId`, `checkpointId`, `status`, `deadline`, `completedAt`, `isFocus` |

---

## Getting Started

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **PostgreSQL** instance (local or hosted)

### 2. Clone & Install Dependencies
```bash
git clone [https://github.com/dvlpFDSkmr/crewPulseLite.git](https://github.com/dvlpFDSkmr/crewPulseLite.git)
cd crewPulseLite/crewpulse-lite
npm install
```

### 3. Environment Setup
Create a `.env` file inside `crewpulse-lite/` and configure your PostgreSQL connection URL:
```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/crewp
