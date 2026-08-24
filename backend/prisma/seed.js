const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const residentPasswordHash = await bcrypt.hash('resident123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@society.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@society.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });

  const resident1 = await prisma.user.upsert({
    where: { email: 'rahul@resident.com' },
    update: {},
    create: {
      name: 'Rahul Sharma',
      email: 'rahul@resident.com',
      passwordHash: residentPasswordHash,
      role: 'RESIDENT',
      flatNumber: 'A-101',
    },
  });

  const resident2 = await prisma.user.upsert({
    where: { email: 'priya@resident.com' },
    update: {},
    create: {
      name: 'Priya Patel',
      email: 'priya@resident.com',
      passwordHash: residentPasswordHash,
      role: 'RESIDENT',
      flatNumber: 'B-205',
    },
  });

  await prisma.setting.upsert({
    where: { key: 'overdue_threshold_days' },
    update: {},
    create: {
      key: 'overdue_threshold_days',
      value: '7',
    },
  });

  const complaint = await prisma.complaint.create({
    data: {
      userId: resident1.id,
      category: 'Plumbing',
      description: 'Leaking tap in kitchen',
      status: 'OPEN',
      priority: 'MEDIUM',
    },
  });

  await prisma.notice.create({
    data: {
      createdById: admin.id,
      title: 'Water Supply Interruption',
      content: 'Water supply will be interrupted tomorrow from 10 AM to 2 PM.',
      isImportant: true,
    },
  });

  console.log('Seeding completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
