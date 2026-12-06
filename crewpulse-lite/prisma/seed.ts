import "dotenv/config";
import { prisma } from "@/lib/prisma";

async function main() {
  // 1 user
  const dev = await prisma.user.create({
    data: { name: "Dev", email: "dev@crewpulse.test" },
  });

  // 1 stage, 4 checkpoints, ek hi call mein
  const stage = await prisma.stage.create({
    data: {
      name: "JavaScript Foundations",
      order: 1,
      checkpoints: {
        create: [
          { title: "Variables & Data Types", order: 1 },
          { title: "Functions", order: 2 },
          { title: "Promises", order: 3 },
          { title: "Async/Await", order: 4 },
        ],
      },
    },
    include: { checkpoints: true },
  });

  // Dev ke liye har checkpoint ki ek row: pehla DONE, Promises focus, baaki PENDING
  await prisma.userProgress.createMany({
    data: stage.checkpoints.map((c) => ({
      userId: dev.id,
      checkpointId: c.id,
      status: c.order === 1 ? "DONE" : "PENDING",
      isFocus: c.order === 3,
    })),
  });

  console.log("Seeded: 1 user, 1 stage, 4 checkpoints, 4 progress rows");
}

main()
  .catch((e) => {
    process.exitCode = 1;
    console.error(e);
  })
  .finally(() => prisma.$disconnect());