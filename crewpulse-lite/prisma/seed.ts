import "dotenv/config";
import { prisma } from "@/lib/prisma";

// midnight UTC, offset days from today: daysFromToday(2) = day after tomorrow, daysFromToday(-2) = day before yesterday
function daysFromToday(days: number) {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + days));
}

const users = [
  { name: "Dev", email: "dev@crewpulse.test" },
  { name: "Jhon", email: "jhon@crewpulse.test" },
  { name: "Aman", email: "aman@crewpulse.test" },
];

const stages = [
  {
    name: "JavaScript Foundations",
    order: 1,
    checkpoints: ["Variables & Data Types", "Functions", "Promises", "Async/Await"],
  },
  {
    name: "TypeScript",
    order: 2,
    checkpoints: ["TypeScript Basics", "Objects & Interfaces", "Generics"],
  },
  {
    name: "React",
    order: 3,
    checkpoints: ["Components & JSX", "React Hooks", "Context API"],
  },
  {
    name: "Next.js & Databases",
    order: 4,
    checkpoints: ["API Routes", "SQL Basics", "ORM"],
  },
];

const sampleProgress: Array<{
  email: string;
  title: string;
  status?: "PENDING" | "DONE";
  deadline?: Date | null;
  completedAt?: Date | null;
  isFocus?: boolean;
}> = [
  { email: "dev@crewpulse.test", title: "Variables & Data Types", status: "DONE", completedAt: new Date() },
  { email: "dev@crewpulse.test", title: "Functions", status: "PENDING", deadline: daysFromToday(-3) },
  { email: "dev@crewpulse.test", title: "Promises", status: "PENDING", deadline: daysFromToday(2), isFocus: true },
  { email: "jhon@crewpulse.test", title: "Variables & Data Types", status: "DONE", completedAt: new Date() },
  { email: "aman@crewpulse.test", title: "Functions", status: "PENDING", deadline: daysFromToday(4) },
];

async function seedUsers() {
  // in order, so ids are Dev=1, Jhon=2, Aman=3 after a reset
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name },
      create: { name: user.name, email: user.email },
    });
  }
}

async function seedStagesAndCheckpoints() {
  for (const stageData of stages) {
    const stage = await prisma.stage.upsert({
      where: { name: stageData.name },
      update: { order: stageData.order },
      create: { name: stageData.name, order: stageData.order },
    });

    for (let i = 0; i < stageData.checkpoints.length; i++) {
      const title = stageData.checkpoints[i];
      const order = i + 1; // checkpoints are numbered from 1

      await prisma.checkpoint.upsert({
        where: { stageId_title: { stageId: stage.id, title } },
        update: { order },
        create: { title, order, stageId: stage.id },
      });
    }
  }
}

// one PENDING row for every user and every checkpoint
async function seedEmptyProgress() {
  const allUsers = await prisma.user.findMany();
  const checkpoints = await prisma.checkpoint.findMany();

  for (const user of allUsers) {
    for (const checkpoint of checkpoints) {
      await prisma.userProgress.upsert({
        // @@unique([userId, checkpointId]) in schema
        where: { userId_checkpointId: { userId: user.id, checkpointId: checkpoint.id } },
        update: {}, // if it exists, leave it alone
        create: { userId: user.id, checkpointId: checkpoint.id, status: "PENDING" },
      });
    }
  }
}

// apply the individual facts (DONE, deadlines, focus)
async function seedSampleProgress() {
  for (const item of sampleProgress) {
    const { email, title, ...changes } = item;

    const user = await prisma.user.findUnique({ where: { email } });
    const checkpoint = await prisma.checkpoint.findFirst({ where: { title } });
    if (!user || !checkpoint) continue; // skip if not found

    await prisma.userProgress.upsert({
      where: { userId_checkpointId: { userId: user.id, checkpointId: checkpoint.id } },
      // undefined fields are ignored by Prisma, so only provided values are updated
      update: changes,
      create: {
        userId: user.id,
        checkpointId: checkpoint.id,
        status: changes.status ?? "PENDING",
        deadline: changes.deadline ?? null,
        completedAt: changes.completedAt ?? null,
        isFocus: changes.isFocus ?? false,
      },
    });
  }
}

async function main() {
  await seedUsers();
  await seedStagesAndCheckpoints();
  await seedEmptyProgress();
  await seedSampleProgress();

  const [userCount, stageCount, checkpointCount, progressCount] = await Promise.all([
    prisma.user.count(),
    prisma.stage.count(),
    prisma.checkpoint.count(),
    prisma.userProgress.count(),
  ]);

  console.log(
    `Seeded: ${userCount} users, ${stageCount} stages, ${checkpointCount} checkpoints, ${progressCount} progress rows`,
  );
}

main()
  .catch((e) => {
    process.exitCode = 1;
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
