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

  // ──────────────────────────────────────────────
  // 5. BLOG POSTS
  // ──────────────────────────────────────────────
  const blogPosts = [
    {
      title: 'Delivra : Votre Nouveau Partenaire de Livraison à Alger',
      body: `## Une Révolution dans la Livraison Locale\n\nDelivra est fier d'annoncer son lancement à Alger ! Notre plateforme connecte les clients avec des livreurs professionnels pour des livraisons rapides et fiables.\n\n### Pourquoi Choisir Delivra ?\n\n- **Rapidité** : Livraison en moins d'une heure dans Alger-centre\n- **Fiabilité** : Suivi GPS en temps réel de votre colis\n- **Simplicité** : Commandez en quelques clics depuis notre application\n- **Sécurité** : Tous nos livreurs sont vérifiés et notés\n\nNotre objectif est simple : rendre la livraison locale aussi facile que commander un repas. Que vous ayez besoin d'envoyer des documents, des colis ou des courses, Delivra est là pour vous.`,
      image: 'https://i.pinimg.com/736x/98/5f/bd/985fbd5ccb14790529a05f41b052cf4d.jpg',
      published: true,
    },
    {
      title: 'Comment Suivre Votre Livraison en Temps Réel',
      body: `## Le Suivi GPS Simplifié\n\nPlus besoin d'attendre sans savoir où se trouve votre colis ! Avec Delivra, vous pouvez suivre chaque étape de votre livraison en temps réel.\n\n### Fonctionnalités de Suivi\n\n1. **Carte Interactive** : Visualisez la position du livreur sur une carte\n2. **Notifications Push** : Recevez des alertes à chaque étape\n3. **Estimation Précise** : Voyez l'heure d'arrivée estimée\n4. **Contact Direct** : Appelez le livreur directement depuis l'application\n\n### Comment ça Marche ?\n\n1. Après avoir créé une livraison, ouvrez la page de suivi\n2. La carte affiche les positions de départ et d'arrivée\n3. Dès qu'un livreur accepte, vous voyez sa position en temps réel\n4. Suivez le parcours jusqu'à la livraison\n\nLe suivi en temps réel vous donne une tranquillité d'esprit incomparable.`,
      image: 'https://i.pinimg.com/736x/3a/44/8b/3a448b36f1117dfdef614bd11eed4409.jpg',
      published: true,
    },
    {
      title: 'Devenir Livreur Partenaire Delivra : Guide Complet',
      body: `## Rejoignez l'Aventure Delivra\n\nVous cherchez un moyen flexible de gagner de l'argent ? Devenez livreur partenaire Delivra et travaillez selon vos horaires.\n\n### Conditions Requises\n\n- Être âgé d'au moins 18 ans\n- Posséder un véhicule (voiture, moto, scooter ou vélo)\n- Avoir un smartphone Android ou iOS\n- Permis de conduire valide (pour véhicules motorisés)\n\n### Ce Que Nous Offrons\n\n| Avantage | Détail |\n|----------|--------|\n| 🔄 Horaires flexibles | Travaillez quand vous voulez |\n| 💰 Gains compétitifs | Jusqu'à 5000 DA par jour |\n| 📱 Application dédiée | Gérez vos livraisons facilement |\n| 🏆 Bonus de performance | Récompenses pour les meilleurs livreurs |\n\n### Comment Postuler\n\n1. Téléchargez l'application Delivra\n2. Créez un compte en tant que livreur\n3. Complétez votre profil avec vos informations\n4. Commencez à recevoir des demandes de livraison\n\nRejoignez notre communauté de livreurs dès aujourd'hui !`,
      image: 'https://i.pinimg.com/736x/9e/bf/44/9ebf448ab105147e0f12ee824d45b1a4.jpg',
      published: true,
    },
    {
      title: '5 Astuces pour une Livraison Réussie',
      body: `## Conseils pour Optimiser Vos Livraisons\n\nQue vous soyez client ou livreur, voici nos meilleurs conseils pour des livraisons sans accroc.\n\n### Pour les Clients\n\n1. **Préparez votre colis à l'avance**\n   Emballez correctement votre colis et assurez-vous qu'il est prêt au moment de la prise en charge.\n\n2. **Soyez précis dans l'adresse**\n   Indiquez des points de repère pour faciliter la localisation. Une adresse précise évite les retards.\n\n3. **Restez joignable**\n   Gardez votre téléphone à portée de main pendant la livraison.\n\n### Pour les Livreurs\n\n4. **Planifiez votre itinéraire**\n   Utilisez les applications de navigation pour optimiser votre trajet.\n\n5. **Communiquez avec le client**\n   Un appel rapide en cas de doute sur l'adresse peut faire gagner du temps à tout le monde.\n\n### Statistiques Clés\n\n- 95% des livraisons Delivra arrivent à l'heure\n- Temps moyen de livraison : 35 minutes\n- 98% de satisfaction client\n\nAppliquez ces astuces et profitez d'une expérience Delivra optimale !`,
      image: 'https://i.pinimg.com/1200x/53/55/cf/5355cf7fa5d2746744e5e7a05c217b84.jpg',
      published: true,
    },
    {
      title: 'Delivra Étend sa Zone de Couverture à Toute l\'Algérie',
      body: `## Une Expansion Nationale\n\nNous sommes ravis d'annoncer l'expansion de Delivra à travers toute l'Algérie ! Après un lancement réussi à Alger, nous étendons nos services aux principales villes du pays.\n\n### Villes Couvertes\n\n- **Alger** : Centre-ville, Bab El Oued, Hydra, Ben Aknoun\n- **Oran** : Centre-ville, Mdina Jdida, Es Senia\n- **Constantine** : Centre-ville, El Khroub\n- **Annaba** : Centre-ville, Sidi Salem\n- **Blida** : Centre-ville, Beni Tamou\n- **Sétif** : Centre-ville\n\n### Nos Engagements\n\n- **Prix transparents** : Pas de frais cachés\n- **Livreurs vérifiés** : Processus de sélection rigoureux\n- **Support client** : Une équipe dédiée 7j/7\n- **Assurance** : Tous les colis sont assurés jusqu'à 50 000 DA\n\n### Perspectives d'Avenir\n\nNous prévoyons d'atteindre 25 villes algériennes d'ici la fin de l'année. Notre objectif est de devenir le leader de la livraison locale en Algérie.\n\nMerci de faire confiance à Delivra !`,
      image: 'https://i.pinimg.com/736x/7f/44/9a/7f449aca8f4ac3be82875710c4f24c15.jpg',
      published: true,
    },
  ];

  for (const post of blogPosts) {
    await prisma.blogPost.create({
      data: post,
    });
    console.log(`✅ Blog post créé: ${post.title}`);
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