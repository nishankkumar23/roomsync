import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const amenities = [
    { slug: "wifi", label: "Wi-Fi" },
    { slug: "washing-machine", label: "Washing machine" },
    { slug: "power-backup", label: "Power backup" },
    { slug: "lift", label: "Lift" },
  ];

  for (const amenity of amenities) {
    await prisma.amenity.upsert({ where: { slug: amenity.slug }, update: { label: amenity.label }, create: amenity });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error("Seed failed", error);
    await prisma.$disconnect();
    process.exitCode = 1;
  });
