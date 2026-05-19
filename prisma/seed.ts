import { PrismaClient, Role } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 شروع seed دیتابیس...')

  // کاربر مدیر
  const adminPass = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: adminPass,
      fullName: 'مدیر سیستم',
      role: Role.ADMIN,
    },
  })

  // کاربر عادی
  const userPass = await bcrypt.hash('user123', 12)
  const user1 = await prisma.user.upsert({
    where: { username: 'ahmad' },
    update: {},
    create: {
      username: 'ahmad',
      password: userPass,
      fullName: 'احمد رضایی',
      role: Role.USER,
    },
  })

  // مشاهده‌کننده
  const viewPass = await bcrypt.hash('view123', 12)
  await prisma.user.upsert({
    where: { username: 'viewer' },
    update: {},
    create: {
      username: 'viewer',
      password: viewPass,
      fullName: 'ناظر سیستم',
      role: Role.VIEWER,
    },
  })

  // کارگزاران نمونه
  const agent1 = await prisma.agent.upsert({
    where: { id: 'agent-1' },
    update: {},
    create: {
      id: 'agent-1',
      name: 'بانک ملت',
      phone: '021-12345678',
      email: 'info@mellatbank.ir',
    },
  })

  const agent2 = await prisma.agent.upsert({
    where: { id: 'agent-2' },
    update: {},
    create: {
      id: 'agent-2',
      name: 'صرافی امین',
      phone: '021-87654321',
      email: 'info@aminexchange.ir',
    },
  })

  // چند حواله نمونه
  await prisma.transfer.createMany({
    skipDuplicates: true,
    data: [
      {
        id: 'transfer-1',
        customerName: 'محمد حسینی',
        description: 'انتقال به ترکیه',
        feePaid: 500000,
        feeReceived: 450000,
        assignedUserId: user1.id,
        agentId: agent1.id,
        status: 'ACTIVE',
        documentsReceived: true,
        finalSheetSent: false,
        customerConfirmed: false,
        isCompleted: false,
      },
      {
        id: 'transfer-2',
        customerName: 'فاطمه احمدی',
        description: 'حواله دبی',
        feePaid: 1200000,
        feeReceived: 1100000,
        assignedUserId: admin.id,
        agentId: agent2.id,
        status: 'ACTIVE',
        documentsReceived: true,
        finalSheetSent: true,
        customerConfirmed: false,
        isCompleted: false,
      },
      {
        id: 'transfer-3',
        customerName: 'علی کریمی',
        description: 'انتقال اروپا',
        feePaid: 2000000,
        feeReceived: 1950000,
        assignedUserId: user1.id,
        agentId: agent1.id,
        status: 'DONE',
        documentsReceived: true,
        finalSheetSent: true,
        customerConfirmed: true,
        isCompleted: true,
        completedAt: new Date(),
      },
    ],
  })

  console.log('✅ Seed با موفقیت انجام شد!')
  console.log('👤 کاربران:')
  console.log('   admin / admin123  → مدیر')
  console.log('   ahmad / user123   → کاربر عادی')
  console.log('   viewer / view123  → مشاهده‌کننده')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
