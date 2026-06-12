const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Début du seed...\n');

  // ──────────────────────────────────────────────
  // 1. ADMIN
  // ──────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('Admin123!', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@delivra.com' },
    update: {},
    create: {
      email: 'admin@delivra.com',
      password: adminPassword,
      fullName: 'Admin Delivra',
      role: 'ADMIN',
      emailVerified: true,
    },
  });
  console.log(`✅ Admin créé: ${admin.fullName} (${admin.email})`);

  // ──────────────────────────────────────────────
  // 2. CLIENTS
  // ──────────────────────────────────────────────
  const clientPassword = await bcrypt.hash('Test123!', 10);

  const clients = [
    { name: 'Sarah Client', email: 'sarah@test.com' },
    { name: 'Mohamed Client', email: 'mohamed@test.com' },
    { name: 'Amina Client', email: 'amina@test.com' },
  ];

  for (const client of clients) {
    const created = await prisma.user.upsert({
      where: { email: client.email },
      update: {},
      create: {
        email: client.email,
        password: clientPassword,
        fullName: client.name,
        role: 'CLIENT',
        emailVerified: true,
      },
    });
    console.log(`✅ Client créé: ${created.fullName} (${created.email})`);
  }

  // ──────────────────────────────────────────────
  // 3. DRIVERS
  // ──────────────────────────────────────────────
  const driverPassword = await bcrypt.hash('Test123!', 10);

  const drivers = [
    { name: 'Karim Driver', email: 'karim@test.com', vehicle: 'CAR', license: 'DRV-001' },
    { name: 'Yacine Driver', email: 'yacine@test.com', vehicle: 'MOTORCYCLE', license: 'DRV-002' },
    { name: 'Nassim Driver', email: 'nassim@test.com', vehicle: 'VAN', license: 'DRV-003' },
  ];

  for (const driver of drivers) {
    const createdUser = await prisma.user.upsert({
      where: { email: driver.email },
      update: {},
      create: {
        email: driver.email,
        password: driverPassword,
        fullName: driver.name,
        role: 'DRIVER',
        emailVerified: true,
      },
    });

    // Create DriverProfile for each driver
    await prisma.driverProfile.upsert({
      where: { userId: createdUser.id },
      update: {
        vehicleType: driver.vehicle,
        licenseNumber: driver.license,
      },
      create: {
        userId: createdUser.id,
        vehicleType: driver.vehicle,
        licenseNumber: driver.license,
        isAvailable: false,
        isOnline: false,
        rating: 0,
        totalDeliveries: 0,
        experienceYears: 0,
        languages: [],
      },
    });
    console.log(`✅ Driver créé: ${createdUser.fullName} (${createdUser.email}) — véhicule: ${driver.vehicle}, licence: ${driver.license}`);
  }

  // ──────────────────────────────────────────────
  // 4. CATEGORIES
  // ──────────────────────────────────────────────
  const categories = [
    { name: 'food', displayName: 'Food', description: 'Food and meals delivery', icon: 'fast-food', image: '/images/categories/food.jpg', color: '#FF6B6B', pricePerKm: 1.5 },
    { name: 'documents', displayName: 'Documents', description: 'Important documents and parcels', icon: 'document-text', image: '/images/categories/documents.jpg', color: '#4ECDC4', pricePerKm: 2.0 },
    { name: 'electronics', displayName: 'Electronics', description: 'Electronic devices and accessories', icon: 'laptop', image: '/images/categories/electronics.jpg', color: '#45B7D1', pricePerKm: 3.0 },
    { name: 'clothing', displayName: 'Clothing', description: 'Clothes and fashion items', icon: 'shirt', image: '/images/categories/clothing.jpg', color: '#96CEB4', pricePerKm: 1.8 },
    { name: 'grocery', displayName: 'Grocery', description: 'Groceries and supermarket items', icon: 'basket', image: '/images/categories/grocery.jpg', color: '#FFEAA7', pricePerKm: 1.2 },
    { name: 'other', displayName: 'Other', description: 'Other types of items', icon: 'ellipsis-horizontal', image: '/images/categories/other.jpg', color: '#DDA0DD', pricePerKm: 2.5 },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat,
    });
    console.log(`✅ Catégorie créée: ${cat.displayName}`);
  }

  console.log('\n🎉 Seed terminé avec succès !');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });