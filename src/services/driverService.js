/**
 * Service Driver
 * Logique métier pour l'espace chauffeur
 */

const { prisma } = require('../config/prisma');
const { updateDeliveryStatus } = require('./deliveryService');
const { createNotification } = require('./notificationService');
const { getIO, emitNotificationToUser } = require('../socket/socketManager');

/**
 * Récupère les livraisons disponibles pour les chauffeurs
 * (status PENDING, sans chauffeur assigné)
 */
const getAvailableDeliveries = async () => {
  const deliveries = await prisma.delivery.findMany({
    where: {
      status: 'PENDING',
      driverId: null,
    },
    include: {
      client: {
        select: {
          id: true,
          fullName: true,
          phone: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
          displayName: true,
          icon: true,
          color: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return deliveries;
};

/**
 * Un chauffeur accepte une livraison disponible
 */
const acceptDelivery = async (deliveryId, driverId) => {
  deliveryId = parseInt(deliveryId, 10);
  driverId = parseInt(driverId, 10);
  if (isNaN(deliveryId)) throw new Error('Invalid delivery ID');
  if (isNaN(driverId)) throw new Error('Invalid driver ID');
  // Vérifie que le chauffeur a un profil conducteur
  const driverProfile = await prisma.driverProfile.findUnique({
    where: { userId: driverId },
  });

  if (!driverProfile) {
    throw new Error('Profil chauffeur incomplet');
  }

  // Vérifie que la livraison existe et est disponible
  const delivery = await prisma.delivery.findUnique({
    where: { id: deliveryId },
    select: { id: true, status: true, driverId: true },
  });

  if (!delivery) {
    throw new Error('Livraison non trouvée');
  }

  if (delivery.status !== 'PENDING' || delivery.driverId) {
    throw new Error('Livraison non disponible');
  }

  // Assigne le chauffeur et passe le statut à ACCEPTED
  const updatedDelivery = await prisma.delivery.update({
    where: { id: deliveryId },
    data: {
      driverId,
      status: 'ACCEPTED',
    },
    include: {
      client: {
        select: {
          id: true,
          fullName: true,
          phone: true,
        },
      },
    },
  });

  // Notify client that a driver accepted their delivery
  try {
    const driverUser = await prisma.user.findUnique({
      where: { id: driverId },
      select: { fullName: true },
    });
    const io = getIO();
    if (io && updatedDelivery.client) {
      const notif = await createNotification({
        userId: updatedDelivery.client.id,
        title: 'Driver Assigned',
        message: `A driver has been assigned to your delivery.`,
        type: 'DELIVERY',
        deliveryId,
      });
      emitNotificationToUser(io, updatedDelivery.client.id, notif);
    }
  } catch (e) {
    console.error('Erreur lors de la notification d\'assignation:', e);
  }

  return updatedDelivery;
};

/**
 * Met à jour le statut d'une livraison assignée au chauffeur
 * Mappe les valeurs frontend (snake_case) vers les enums Prisma
 */
const driverUpdateStatus = async (deliveryId, driverId, driverStatus) => {
  deliveryId = parseInt(deliveryId, 10);
  driverId = parseInt(driverId, 10);
  if (isNaN(deliveryId)) throw new Error('Invalid delivery ID');
  if (isNaN(driverId)) throw new Error('Invalid driver ID');
  // Mapping des valeurs frontend vers les enums Prisma
  const STATUS_MAP = {
    picked_up: 'PICKED_UP',
    on_the_way: 'ON_THE_WAY',
    delivered: 'DELIVERED',
  };

  const prismaStatus = STATUS_MAP[driverStatus];

  if (!prismaStatus) {
    throw new Error('Statut invalide');
  }

  // Vérifie que la livraison existe et est assignée à ce chauffeur
  const delivery = await prisma.delivery.findUnique({
    where: { id: deliveryId },
    select: { id: true, driverId: true },
  });

  if (!delivery) {
    throw new Error('Livraison non trouvée');
  }

  if (delivery.driverId !== driverId) {
    throw new Error('Non autorisé — cette livraison ne vous est pas assignée');
  }

  // Utilise la machine à états du deliveryService
  const updatedDelivery = await updateDeliveryStatus(deliveryId, prismaStatus);

  return updatedDelivery;
};

/**
 * Historique des livraisons du chauffeur connecté
 */
const getDriverDeliveries = async (driverId, filters = {}, page = 1, limit = 20) => {
  driverId = parseInt(driverId, 10);
  if (isNaN(driverId)) throw new Error('Invalid driver ID');
  const where = { driverId };

  if (filters.status) {
    where.status = filters.status;
  }

  const safeLimit = Math.min(limit, 100);
  const skip = (page - 1) * safeLimit;

  const [deliveries, total] = await prisma.$transaction([
    prisma.delivery.findMany({
      where,
      skip,
      take: safeLimit,
      select: {
        id: true,
        trackingNumber: true,
        pickupAddress: true,
        deliveryAddress: true,
        pickupLat: true,
        pickupLng: true,
        deliveryLat: true,
        deliveryLng: true,
        totalPrice: true,
        status: true,
        createdAt: true,
        client: {
          select: {
            id: true,
            fullName: true,
            phone: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    }),
    prisma.delivery.count({ where }),
  ]);

  return {
    deliveries,
    total,
    page,
    limit: safeLimit,
    totalPages: Math.ceil(total / safeLimit),
  };
};

/**
 * Met à jour le statut en ligne du chauffeur
 */
const updateOnlineStatus = async (driverId, isOnline) => {
  driverId = parseInt(driverId, 10);
  if (isNaN(driverId)) throw new Error('Invalid driver ID');
  const driverProfile = await prisma.driverProfile.findUnique({
    where: { userId: driverId },
  });

  if (!driverProfile) {
    throw new Error('Profil chauffeur incomplet');
  }

  const updated = await prisma.driverProfile.update({
    where: { userId: driverId },
    data: {
      isOnline,
      isAvailable: isOnline,
    },
  });

  return updated;
};

/**
 * Met à jour la position GPS du chauffeur
 */
const updateLocation = async (driverId, lat, lng) => {
  driverId = parseInt(driverId, 10);
  if (isNaN(driverId)) throw new Error('Invalid driver ID');
  const driverProfile = await prisma.driverProfile.findUnique({
    where: { userId: driverId },
  });

  if (!driverProfile) {
    throw new Error('Profil chauffeur incomplet');
  }

  const updated = await prisma.driverProfile.update({
    where: { userId: driverId },
    data: {
      currentLat: lat,
      currentLng: lng,
    },
  });

  return updated;
};

/**
 * Récupère les gains du chauffeur pour une période donnée
 */
const getDriverEarnings = async (driverId, period = 'total') => {
  driverId = parseInt(driverId, 10);
  if (isNaN(driverId)) throw new Error('Invalid driver ID');
  const now = new Date();
  let dateFilter;

  switch (period) {
    case 'today':
      dateFilter = { gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()) };
      break;
    case 'week': {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      dateFilter = { gte: startOfWeek };
      break;
    }
    case 'month':
      dateFilter = { gte: new Date(now.getFullYear(), now.getMonth(), 1) };
      break;
    case 'total':
    default:
      dateFilter = undefined;
      break;
  }

  const where = {
    driverId,
    status: 'DELIVERED',
    ...(dateFilter ? { updatedAt: dateFilter } : {}),
  };

  const [aggregation, transactions] = await Promise.all([
    prisma.delivery.aggregate({
      where,
      _sum: { totalPrice: true },
      _count: true,
    }),
    prisma.delivery.findMany({
      where,
      select: {
        id: true,
        trackingNumber: true,
        totalPrice: true,
        updatedAt: true,
        pickupAddress: true,
        deliveryAddress: true,
      },
      orderBy: { updatedAt: 'desc' },
      take: 50,
    }),
  ]);

  return {
    total: aggregation._sum.totalPrice || 0,
    amount: aggregation._count,
    change: 0,
    transactions,
  };
};

/**
 * Récupère les statistiques de gains (today, week, month)
 */
const getDriverEarningsStats = async (driverId) => {
  driverId = parseInt(driverId, 10);
  if (isNaN(driverId)) throw new Error('Invalid driver ID');
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [todayAgg, weekAgg, monthAgg] = await Promise.all([
    prisma.delivery.aggregate({
      where: { driverId, status: 'DELIVERED', updatedAt: { gte: startOfDay } },
      _sum: { totalPrice: true },
    }),
    prisma.delivery.aggregate({
      where: { driverId, status: 'DELIVERED', updatedAt: { gte: startOfWeek } },
      _sum: { totalPrice: true },
    }),
    prisma.delivery.aggregate({
      where: { driverId, status: 'DELIVERED', updatedAt: { gte: startOfMonth } },
      _sum: { totalPrice: true },
    }),
  ]);

  return {
    today_earnings: todayAgg._sum.totalPrice || 0,
    week_earnings: weekAgg._sum.totalPrice || 0,
    month_earnings: monthAgg._sum.totalPrice || 0,
  };
};

/**
 * Rejeter une livraison (la rend disponible à nouveau)
 */
const rejectDelivery = async (deliveryId, driverId) => {
  deliveryId = parseInt(deliveryId, 10);
  driverId = parseInt(driverId, 10);
  if (isNaN(deliveryId)) throw new Error('Invalid delivery ID');
  if (isNaN(driverId)) throw new Error('Invalid driver ID');
  const delivery = await prisma.delivery.findUnique({
    where: { id: deliveryId },
    select: { id: true, driverId: true, status: true },
  });

  if (!delivery) {
    throw new Error('Livraison non trouvée');
  }

  if (delivery.driverId !== driverId) {
    throw new Error('Non autorisé — cette livraison ne vous est pas assignée');
  }

  if (!['ACCEPTED', 'PICKED_UP', 'ON_THE_WAY'].includes(delivery.status)) {
    throw new Error('Cette livraison ne peut pas être rejetée');
  }

  const updatedDelivery = await prisma.delivery.update({
    where: { id: deliveryId },
    data: {
      driverId: null,
      status: 'PENDING',
    },
  });

  return updatedDelivery;
};

module.exports = {
  getAvailableDeliveries,
  acceptDelivery,
  driverUpdateStatus,
  getDriverDeliveries,
  updateOnlineStatus,
  updateLocation,
  getDriverEarnings,
  getDriverEarningsStats,
  rejectDelivery,
};