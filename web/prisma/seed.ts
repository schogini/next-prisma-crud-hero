import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.post.createMany({
    data: [
      {
        title: "Hello World",
        content: "First post created by seed script",
        published: true
      },
      {
        title: "Draft Post",
        content: "This one is not published yet",
        published: false
      }
    ],
    skipDuplicates: true
  });
}

main()
  .then(async () => {
    console.log("Seed done.");
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
