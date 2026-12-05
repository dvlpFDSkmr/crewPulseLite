import { prisma } from "@/lib/prisma";
import "dotenv/config";

async function main() {
  try {
    const result = await prisma.$queryRaw`Select 1 As result`;
    console.log(result);
  } catch (err) {
    console.error("Ping failed:", err);
    process.exitCode = 1;
  }
}

main().finally(async () => {
  await prisma.$disconnect();
});
