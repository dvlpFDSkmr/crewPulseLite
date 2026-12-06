import "dotenv/config";
import { prisma } from "@/lib/prisma";

async function main() {
  // 1. CLEAR EXISTING DATA (Child se Parent ki taraf)
  // Warning: Ye app se manually add kiya hua data (adam, aman, jhon) bhi delete kar dega!
  console.log("Clearing existing data...");
  await prisma.userProgress.deleteMany();
  await prisma.checkpoint.deleteMany();
  await prisma.stage.deleteMany();
  await prisma.user.deleteMany();

  console.log("Resetting ID sequences...");
  await prisma.$executeRawUnsafe(`ALTER SEQUENCE "User_id_seq" RESTART WITH 1;`);
  await prisma.$executeRawUnsafe(`ALTER SEQUENCE "Stage_id_seq" RESTART WITH 1;`);
  await prisma.$executeRawUnsafe(`ALTER SEQUENCE "Checkpoint_id_seq" RESTART WITH 1;`);
  await prisma.$executeRawUnsafe(`ALTER SEQUENCE "UserProgress_id_seq" RESTART WITH 1;`);

  // 2. Create User
  const dev = await prisma.user.create({
    data: { name: "Dev", email: "dev@crewpulse.test" },
  });

  // 3. Create Stage + Checkpoints (Nested create)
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

  // 4. Create Progress for Dev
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

main()
  .catch((e) => {
    process.exitCode = 1;
    console.error(e);
  })
  .finally(() => prisma.$disconnect());
