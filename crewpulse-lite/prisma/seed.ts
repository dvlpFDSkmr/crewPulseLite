// Wipes all data, resets id counters, inserts 1 user, 1 stage, 4 checkpoints, 4 progress rows

import "dotenv/config";
import { prisma } from "@/lib/prisma";

async function main() {
  // 1. CLEAR EXISTING DATA (Child se Parent ki taraf)
  console.log("Clearing existing data...");
  await prisma.userProgress.deleteMany();
  await prisma.checkpoint.deleteMany();
  await prisma.stage.deleteMany();
  await prisma.user.deleteMany();

  // after deleting makes Ids start from 1 again, Run raw SQL string. seed.
  console.log("Resetting ID sequences...");
  await prisma.$executeRawUnsafe(`ALTER SEQUENCE "User_id_seq" RESTART WITH 1;`);
  await prisma.$executeRawUnsafe(`ALTER SEQUENCE "Stage_id_seq" RESTART WITH 1;`);
  await prisma.$executeRawUnsafe(`ALTER SEQUENCE "Checkpoint_id_seq" RESTART WITH 1;`);
  await prisma.$executeRawUnsafe(`ALTER SEQUENCE "UserProgress_id_seq" RESTART WITH 1;`);

  // Create User Dev with id = 1
  const dev = await prisma.user.create({
    data: { name: "Dev", email: "dev@crewpulse.test" },
  });

  // Create Stage with 4 Checkpoints (Nested create)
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
    // Returns the created checkpoints so their ids are known.
    include: { checkpoints: true },
  });

  // Four Progress for Dev, CKP order 1 done and 3rd order on focus(in progress)
  await prisma.userProgress.createMany({
    data: stage.checkpoints.map((c) => ({
      userId: dev.id,
      checkpointId: c.id,
      status: c.order === 1 ? "DONE" : "PENDING",
      isFocus: c.order === 3,
    })),
  });

  console.log("✅ Seeded: 1 user, 1 stage, 4 checkpoints, 4 progress rows");
}

// on error console the error and exit
main()
  .catch((e) => {
    process.exitCode = 1;
    console.error(e);
  }) // Close the pool so scripts can exit.
  .finally(() => prisma.$disconnect());
