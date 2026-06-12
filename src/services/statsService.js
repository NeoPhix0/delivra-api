/**
 * Service Stats
 * Logique métier pour les statistiques utilisateur, chauffeur et admin
 */

const { prisma } = require('../config/prisma');

/**
 * Statistiques pour un client
 */
const getUserStats = async (userId) => {
  const [activeOrders, pendingOrders, completedOrders, cancelledOrders, totalOrders, totalSpentAgg] = await Promise.all([
    prisma.delivery.count({
      where: { clientId: userId, status: { in: ['ACCEPTED', 'PICKED_UP', 'ON_THE_WAY'] } },
    }),
    prisma.delivery.count({
      where: { clientId: userId, status: 'PENDING' },
    }),
    prisma.delivery.count({
      where: { clientId: userId, status: 'DELIVERED' },
    }),
    prisma.delivery.count({
      where: { clientId: userId, status: 'CANCELLED' },
    }),
    prisma.delivery.count({
      where: { clientId: userId },
    }),
    prisma.delivery.aggregate({
      where: { clientId: userId, status: 'DELIVERED' },
      _sum: { totalPrice: true },
    }),
  ]);

  return {
    active_orders: activeOrders,
    pending_orders: pendingOrders,
    completed_orders: completedOrders,
    cancelled_orders: cancelledOrders,
    total_orders: totalOrders,
    total_spent: totalSpentAgg._sum.totalPrice || 0,
  };
};

/**
 * Statistiques pour un chauffeur
 */
const getDriverStats = async (userId) => {
  const driverProfile = await prisma.driverProfile.findUnique({
    where: { userId },
    select: { isOnline: true, rating: true },
  });

  const [completedDeliveries, activeDeliveries] = await Promise.all([
    prisma.delivery.count({
      where: { driverId: userId, status: 'DELIVERED' },
    }),
    prisma.delivery.count({
      where: { driverId: userId, status: { in: ['ACCEPTED', 'PICKED_UP', 'ON_THE_WAY'] } },
    }),
  ]);

  // Earnings calculations
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [todayAgg, weekAgg, monthAgg] = await Promise.all([
    prisma.delivery.aggregate({
      where: { driverId: userId, status: 'DELIVERED', updatedAt: { gte: startOfDay } },
      _sum: { totalPrice: true },
    }),
    prisma.delivery.aggregate({
      where: { driverId: userId, status: 'DELIVERED', updatedAt: { gte: startOfWeek } },
      _sum: { totalPrice: true },
    }),
    prisma.delivery.aggregate({
      where: { driverId: userId, status: 'DELIVERED', updatedAt: { gte: startOfMonth } },
      _sum: { totalPrice: true },
    }),
  ]);

  return {
    is_online: driverProfile?.isOnline || false,
    completed_deliveries: completedDeliveries,
    active_deliveries: activeDeliveries,
    average_rating: driverProfile?.rating || 0,
    earnings: {
      today_earnings: todayAgg._sum.totalPrice || 0,
      week_earnings: weekAgg._sum.totalPrice || 0,
      month_earnings: monthAgg._sum.totalPrice || 0,
    },
  };
};

/**
 * Statistiques pour un administrateur
 */
const getAdminStats = async () => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [
    totalUsers,
    totalDrivers,
    totalDeliveries,
    totalRevenueAgg,
    pendingDeliveries,
    activeDeliveries,
    completedToday,
  ] = await Promise.all([
    prisma.user.count({ where: { role: 'CLIENT', isActive: true } }),
    prisma.user.count({ where: { role: 'DRIVER', isActive: true } }),
    prisma.delivery.count(),
    prisma.delivery.aggregate({
      where: { status: 'DELIVERED' },
      _sum: { totalPrice: true },
    }),
    prisma.delivery.count({ where: { status: 'PENDING' } }),
    prisma.delivery.count({
      where: { status: { in: ['ACCEPTED', 'PICKED_UP', 'ON_THE_WAY'] } },
    }),
    prisma.delivery.count({
      where: { status: 'DELIVERED', updatedAt: { gte: startOfToday } },
    }),
  ]);

  return {
    total_users: totalUsers,
    total_drivers: totalDrivers,
    total_deliveries: totalDeliveries,
    total_revenue: totalRevenueAgg._sum.totalPrice || 0,
    pending_deliveries: pendingDeliveries,
    active_deliveries: activeDeliveries,
    completed_today: completedToday,
  };
};

module.exports = {
  getUserStats,
  getDriverStats,
  getAdminStats,
};