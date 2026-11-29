import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const confirmationPhrase = "PROVISION_ROOMSYNC_FOUNDER";
const email = process.env.INITIAL_FOUNDER_EMAIL?.trim().toLowerCase();
const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!connectionString) throw new Error("Set DIRECT_URL or DATABASE_URL before provisioning the Founder role.");
if (!email) throw new Error("Set INITIAL_FOUNDER_EMAIL to an existing RoomSync account email.");
if (process.env.FOUNDER_BOOTSTRAP_CONFIRMATION !== confirmationPhrase) {
  throw new Error(`Set FOUNDER_BOOTSTRAP_CONFIRMATION=${confirmationPhrase} to confirm this local operation.`);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  const [user, founderRole] = await Promise.all([
    prisma.user.findUnique({ where: { email }, select: { id: true, status: true } }),
    prisma.role.findUnique({ where: { slug: "founder" }, select: { id: true } }),
  ]);

  if (!user) {
    throw new Error("No RoomSync user exists for INITIAL_FOUNDER_EMAIL. Sign in first, then call POST /api/auth/sync.");
  }
  if (user.status !== "ACTIVE") throw new Error("The requested Founder account is not active.");
  if (!founderRole) throw new Error("The system Founder role is missing. Run npm run db:seed first.");

  const existingFounder = await prisma.userRole.findFirst({
    where: { roleId: founderRole.id, revokedAt: null, OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] },
    select: { userId: true },
  });
  if (existingFounder && existingFounder.userId !== user.id) {
    throw new Error("An active Founder already exists. Use a future audited Founder-transfer procedure rather than creating another Founder.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: founderRole.id } },
      update: { revokedAt: null, expiresAt: null },
      create: { userId: user.id, roleId: founderRole.id },
    });
    await tx.auditLog.create({
      data: {
        actorId: user.id,
        action: "founder.provisioned",
        entityType: "userRole",
        entityId: user.id,
        metadata: { source: "local-founder-provisioning-script" },
      },
    });
  });

  console.log("Founder role provisioned for the configured RoomSync account.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error("Founder provisioning failed", error);
    await prisma.$disconnect();
    process.exitCode = 1;
  });
