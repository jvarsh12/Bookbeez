const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

async function main() {
  const prisma = new PrismaClient();

  // Test connectivity
  const ping = await prisma.$queryRaw`SELECT 1 as ok`;
  console.log('DB connected:', ping);

  // Find and reset admin user
  const users = await prisma.$queryRaw`SELECT id, email, role, status FROM flat_accounts WHERE email = 'rishi.varshney@gmail.com'`;
  console.log('User found:', JSON.stringify(users, null, 2));
  if (users.length > 0) {
    const hash = await bcrypt.hash('Admin@123', 10);
    await prisma.$executeRaw`UPDATE flat_accounts SET password = ${hash} WHERE email = 'rishi.varshney@gmail.com'`;
    console.log('Password reset to: Admin@123');
  } else {
    console.log('User not found!');
  }
  await prisma.$disconnect();
}
main().catch(e => { console.error(e); process.exit(1); });
