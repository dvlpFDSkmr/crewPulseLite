# CrewPulse Lite

A small team progress board. A team follows a learning path made of **stages**, and each stage has **checkpoints**. Every person has a status (PENDING or DONE) for every checkpoint, and one current **focus** task.

Built with Next.js (Pages Router), TypeScript and Prisma. It is a practice project and runs on localhost only. There is no login.

## What it does

- Add team members, stages and checkpoints from three small forms.
- Each stage is an accordion. It shows every checkpoint with one pill per person (grey = PENDING, green = DONE, blue ring = that person's focus).
- A stage header shows `x of y done`. A checkpoint counts as done only when **all users** have finished it.
- The Live Board shows one card per person with their percentage and current focus.
- Click a card to pick a new focus from that person's pending checkpoints.
- "Mark Done" finishes the focus task and clears the focus.
- The Team progress bar at the top shows the percentage of all progress rows that are DONE.

## Tech

- Next.js (Pages Router) and React
- TypeScript
- Prisma ORM

## Getting started

1. Install packages:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root with your database connection:

   ```
   DATABASE_URL="your-database-url"
   ```

3. Create the tables and load the sample data. `migrate reset` wipes the database and then runs the seed:

   ```bash
   npx prisma migrate reset
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000

## Sample data (seed)

The seed creates a clean starting point:
The seed uses plain `create`, so it only works on an empty database. To run it again, use `npx prisma migrate reset`.

## Data model

| Table | What it stores |
|---|---|
| `User` | name, email |
| `Stage` | name, order |
| `Checkpoint` | title, order, which stage it belongs to |
| `UserProgress` | one row per user and checkpoint: `status` (PENDING or DONE) and `isFocus` |

`UserProgress` has a unique pair of `userId` and `checkpointId`. A new user gets one row for every checkpoint, and a new checkpoint gets one row for every user.

## API

| Route | Method | What it does |
|---|---|---|
| `/api/board` | GET | Returns `{ users, stages, checkpoints, progress }` as flat lists |
| `/api/users` | POST | Body `{ name, email }`. Creates a user with a PENDING row for every checkpoint |
| `/api/stages` | POST | Body `{ name }`. Creates a stage. Its order is the number of stages + 1 |
| `/api/checkpoints` | POST | Body `{ title, stageId }`. Creates a checkpoint with a PENDING row for every user |
| `/api/progress` | PATCH | With `focus: true`, makes that checkpoint the user's only focus. Without it, marks the checkpoint DONE |

`/api/progress` body: `{ userId, checkpointId, focus? }`

The server only reads and writes the database. Percentages, "x of y done" and the focus dropdown are all worked out in the browser from the board data.

Opening `/api/users`, `/api/stages` or `/api/checkpoints` in the browser shows a 405 error. This is expected because they only accept POST. Use `/api/board` to see the data, or run `npx prisma studio`.

## Project structure

```
prisma/
  schema.prisma          database models
  seed.ts                sample data
src/
  lib/
    prisma.ts            Prisma client
    client.ts            api() helper for fetch calls
    progress.ts          getEntry, getFocus, percent
  types/index.ts         shared types
  styles/globals.css     all styles
  pages/
    _app.tsx             top bar and layout
    index.tsx            the board page
    api/
      board/index.ts
      users/index.ts
      stages/index.ts
      checkpoints/index.ts
      progress/index.ts
  components/
    AddUserForm.tsx
    AddStageForm.tsx
    AddCheckpointForm.tsx
    StageAccordion.tsx
    StatusPill.tsx
    LiveBoard.tsx
    FocusPanel.tsx
```

## How the page works

1. `index.tsx` calls `/api/board` once when the page opens and keeps the result in state.
2. After any change (a form, Save Focus, Mark Done), the component calls `onChanged`, which loads the board again.
3. All screens read from that single board object, so there is only one source of truth.

## Useful commands

```bash
npm run dev              # start the app
npx prisma studio        # look at the database in the browser
npx prisma migrate reset # wipe the database and run the seed
npx prisma db seed       # run the seed only (empty database)
```
