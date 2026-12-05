import { prisma } from "@/lib/prisma";
import "dotenv/config";

// returns UTC, daysFromToday(2) = day after tomorrow day(-2) = day before yesterday
function daysFromToday(days: number) {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDay() + days));
}

const users = [
  { name: "Admin", email: "admin@crewpulse.test", role: "ADMIN" },
  { name: "Dev", email: "dev@crewpulse.test", role: "EMPLOYEE" },
  { name: "Jhon", email: "jhon@crewpulse.test", role: "EMPLOYEE" },
  { name: "Aman", email: "aman@crewpulse.test", role: "EMPLOYEE" },
] as const;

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
  for (const user of users) {
    await prisma.user.upsert({
      // finds whether email exists
      where: { email: user.email },
      // if exists do this
      update: { name: user.name, role: user.role },
      // else do this
      create: { name: user.name, email: user.email, role: user.role },
    });
  }
}

async function seedStagesAndCheckpoints() {
  // update stages
  for (const stageData of stages) {
    // save stage to be used for checkpoint
    const stage = await prisma.stage.upsert({
      where: { name: stageData.name },
      update: { order: stageData.order },
      create: { name: stageData.name, order: stageData.order },
    });

    // update checkpoint under each stage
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

// pending row for every checkpoint
async function seedEmptyProgress() {
  // store all EMPLOYEES
  const employees = await prisma.user.findMany({ where: { role: "EMPLOYEE" } });
  // store all checkpoints
  const checkpoints = await prisma.checkpoint.findMany();

  for (const employee of employees) {
    // for every employee,
    for (const checkpoint of checkpoints) {
      // for every checkpoint/employee
      await prisma.userProgress.upsert({
        //  @@unique([userId, checkpointId]) in schema
        where: { userId_checkpointId: { userId: employee.id, checkpointId: checkpoint.id } },
        // if exist leave along
        update: {},
        create: { userId: employee.id, checkpointId: checkpoint.id, status: "PENDING" },
      });
    }
  }
}

// for sample progress, initally all pending
async function seedSampleProgress() {
  for (const item of sampleProgress) {
    const { email, title, ...changes } = item;

    // get user & checkpoint of that email
    const user = await prisma.user.findUnique({ where: { email } });
    const checkpoint = await prisma.checkpoint.findFirst({ where: { title } });
    if (!user || !checkpoint) continue; // skip if not found

    await prisma.userProgress.upsert({
      where: { userId_checkpointId: { userId: user.id, checkpointId: checkpoint.id } },
      // Prisma ignores fields that are undefined, so only the values we provided get updated.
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

  const [users, stages, checkpoints, progress] = await Promise.all([
    prisma.user.count(),
    prisma.stage.count(),
    prisma.checkpoint.count(),
    prisma.userProgress.count(),
  ]);

  console.log(`Seeded: ${users} users, ${stages} stages, ${checkpoints} checkpoints, ${progress} progress rows`);
}

main()
  .catch((e) => {
    process.exitCode = 1;
    console.log(e);
  })
  .finally(async () => {
    prisma.$disconnect();
  });
