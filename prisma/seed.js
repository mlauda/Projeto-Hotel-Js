require("dotenv").config();
const prisma = require("../src/lib/prisma");
const { hashPassword } = require("../src/lib/hash");

async function main() {
  const roleNames = ["SUPER_ADMIN", "ADMIN", "RECEPTION", "FINANCE", "HOUSEKEEPING", "MANAGER"];

  for (const name of roleNames) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  // Cria um hotel demo
  const hotel = await prisma.hotel.upsert({
    where: { id: "demo-hotel-id" },
    update: {},
    create: { id: "demo-hotel-id", name: "Hotel Demo", city: "Manaus" },
  });

  // Cria usuário admin demo
  const email = "admin@demo.com";
  const passwordHash = await hashPassword("123456");

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { name: "Admin Demo", email, passwordHash, hotelId: hotel.id },
  });

  const adminRole = await prisma.role.findUnique({ where: { name: "ADMIN" } });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId: adminRole.id } },
    update: {},
    create: { userId: user.id, roleId: adminRole.id },
  });

  console.log("Seed OK: admin@demo.com / 123456");
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });