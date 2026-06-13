/**
 * Service Notification
 * Logique métier pour la gestion des notifications
 */

const { prisma } = require('../config/prisma');

/**
 * Récupère les notifications d'un utilisateur avec pagination
 */
const getUserNotifications = async (userId, page = 1, limit = 20) => {
  const safeLimit = Math.min(limit, 100);
  const skip = (page - 1) * safeLimit;

  const [notifications, total, unreadCount] = await prisma.$transaction([
    prisma.notification.findMany({
      where: { userId },
      skip,
      take: safeLimit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.count({ where: { userId } }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ]);

  return {
    notifications,
    total,
    page,
    limit: safeLimit,
    totalPages: Math.ceil(total / safeLimit),
    unreadCount,
  };
};

/**
 * Crée une notification et la retourne
 */
const createNotification = async ({ userId, title, message, type, deliveryId = null }) => {
  const notification = await prisma.notification.create({
    data: {
      userId,
      title,
      message,
      type,
      deliveryId,
      isRead: false,
    },
  });
  return notification;
};

/**
 * Marque une notification comme lue
 */
const markAsRead = async (notificationId, userId) => {
  const notification = await prisma.notification.findUnique({
    where: { id: notificationId },
    select: { id: true, userId: true },
  });

  if (!notification) {
    throw new Error('Notification non trouvée');
  }

  if (notification.userId !== userId) {
    throw new Error('Non autorisé');
  }

  await prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
  });
};

/**
 * Marque toutes les notifications d'un utilisateur comme lues
 */
const markAllAsRead = async (userId) => {
  const result = await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });

  return result.count;
};

/**
 * Récupère le nombre de notifications non lues
 */
const getUnreadCount = async (userId) => {
  const count = await prisma.notification.count({
    where: { userId, isRead: false },
  });

  return count;
};

module.exports = {
  getUserNotifications,
  createNotification,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
};