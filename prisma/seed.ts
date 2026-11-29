import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { permissionCatalogue, systemRoles } from "../src/lib/rbac/catalogue";

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) throw new Error("DIRECT_URL or DATABASE_URL must be configured before seeding.");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function seedSystemAccess() {
  for (const permission of permissionCatalogue) {
    await prisma.permission.upsert({
      where: { key: permission.key },
      update: { category: permission.category, description: permission.description },
      create: permission,
    });
  }

  const permissions = await prisma.permission.findMany({ select: { id: true, key: true } });
  const permissionIds = new Map(permissions.map((permission) => [permission.key, permission.id]));

  for (const definition of systemRoles) {
    const role = await prisma.role.upsert({
      where: { slug: definition.slug },
      update: {
        name: definition.name,
        description: definition.description,
        isSystem: true,
        isAssignable: definition.slug !== "founder",
      },
      create: {
        slug: definition.slug,
        name: definition.name,
        description: definition.description,
        isSystem: true,
        isAssignable: definition.slug !== "founder",
      },
    });

    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: definition.grants.map((grant) => {
        const permissionId = permissionIds.get(grant.key);
        if (!permissionId) throw new Error(`Missing seeded permission: ${grant.key}`);
        return { roleId: role.id, permissionId, scope: grant.scope };
      }),
    });
  }
}

async function seedDevelopmentCatalogue() {
  // These are reusable catalog entries, not listings or user data. No demo accounts,
  // properties, payments, messages, or employee records are ever created by this seed.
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

async function main() {
  await seedSystemAccess();
  await seedDevelopmentCatalogue();
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error("Seed failed", error);
    await prisma.$disconnect();
    process.exitCode = 1;
  });
