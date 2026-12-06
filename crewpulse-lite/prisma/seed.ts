import "dotenv/config";
import { prisma } from "@/lib/prisma";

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

// Sample progress: kaun DONE hai, kiska focus kya hai
const sampleProgress: {
  email: string;
  title: string;
  status?: "PENDING" | "DONE";
  completedAt?: Date;
  isFocus?: boolean;
}[] = [
  { email: "dev@crewpulse.test", title: "Variables & Data Types", status: "DONE", completedAt: new Date() },
  { email: "dev@crewpulse.test", title: "Promises", isFocus: true },
  { email: "jhon@crewpulse.test", title: "Variables & Data Types", status: "DONE", completedAt: new Date() },
];

async function seedUsers() {
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name },
      create: user,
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
      const order = i + 1;

      await prisma.checkpoint.upsert({
        where: { stageId_title: { stageId: stage.id, title } },
        update: { order },
        create: { title, order, stageId: stage.id },
      });
    }
  }
}

// Har user ke liye har checkpoint ki ek PENDING row
async function seedEmptyProgress() {
  const allUsers = await prisma.user.findMany();
  const checkpoints = await prisma.checkpoint.findMany();

  for (const user of allUsers) {
    for (const checkpoint of checkpoints) {
      await prisma.userProgress.upsert({
        where: { userId_checkpointId: { userId: user.id, checkpointId: checkpoint.id } },
        update: {},
        create: { userId: user.id, checkpointId: checkpoint.id, status: "PENDING" },
      });
    }
  }
}

async function seedSampleProgress() {
  for (const item of sampleProgress) {
    const { email, title, ...changes } = item;

    const user = await prisma.user.findUnique({ where: { email } });
    const checkpoint = await prisma.checkpoint.findFirst({ where: { title } });
    if (!user || !checkpoint) continue;

    await prisma.userProgress.update({
      where: { userId_checkpointId: { userId: user.id, checkpointId: checkpoint.id } },
      data: changes,
    });
  }
}

async function main() {
  await seedUsers();
  await seedStagesAndCheckpoints();
  await seedEmptyProgress();
  await seedSampleProgress();

  const [u, s, c, p] = await Promise.all([
    prisma.user.count(),
    prisma.stage.count(),
    prisma.checkpoint.count(),
    prisma.userProgress.count(),
  ]);
  console.log(`Seeded: ${u} users, ${s} stages, ${c} checkpoints, ${p} progress rows`);
}

main()
  .catch((e) => {
    process.exitCode = 1;
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
