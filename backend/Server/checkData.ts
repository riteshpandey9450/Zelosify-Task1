import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkData() {
  try {
    const openingsCount = await prisma.opening.count();
    console.log('Openings count:', openingsCount);

    const usersCount = await prisma.user.count();
    console.log('Users count:', usersCount);

    const tenantsCount = await prisma.tenants.count();
    console.log('Tenants count:', tenantsCount);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkData();