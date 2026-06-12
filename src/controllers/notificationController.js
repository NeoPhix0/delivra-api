/**
 * Contrôleur Notification
 * Gère les requêtes HTTP pour les notifications
 */

const { prisma } = require('../config/prisma');
const logger = require('../config/logger');
const {
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
} = require('../services/notificationService');

/**
 * Récupère les notifications de l'utilisateur connecté
 * @route   GET /notifications
 */
const getNotificationsHandler = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const result = await getUserNotifications(req.user.userId, page, limit);

    res.status(200).json({
      notifications: result.notifications,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
      unreadCount: result.unreadCount,
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      message: 'Erreur lors de la récupération des notifications',
    });
  }
};

/**
 * Marque une notification comme lue
 * @route   PATCH /notifications/:id/read
 */
const markAsReadHandler = async (req, res) => {
  try {
    const { id } = req.params;

    await markAsRead(parseInt(id), req.user.userId);

    res.status(200).json({
      message: 'Notification marquée comme lue',
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Notification non trouvée') {
      return res.status(404).json({
        message: 'Notification non trouvée',
      });
    }
    if (error.message === 'Non autorisé') {
      return res.status(403).json({
        message: 'Non autorisé',
      });
    }
    res.status(500).json({
      message: 'Erreur lors du marquage de la notification',
    });
  }
};

/**
 * Marque toutes les notifications comme lues
 * @route   PATCH /notifications/read-all
 */
const markAllAsReadHandler = async (req, res) => {
  try {
    const count = await markAllAsRead(req.user.userId);

    res.status(200).json({
      message: 'Toutes les notifications marquées comme lues',
      count,
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      message: 'Erreur lors du marquage des notifications',
    });
  }
};

/**
 * Récupère le nombre de notifications non lues
 * @route   GET /notifications/unread-count
 */
const getUnreadCountHandler = async (req, res) => {
  try {
    const count = await getUnreadCount(req.user.userId);

    res.status(200).json({ count });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      message: 'Erreur lors de la récupération du nombre de notifications',
    });
  }
};

/**
 * Supprimer une notification
 * @route   DELETE /notifications/:id
 */
const deleteNotificationHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await prisma.notification.findUnique({
      where: { id: parseInt(id) },
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification non trouvée' });
    }

    if (notification.userId !== req.user.userId) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    await prisma.notification.delete({ where: { id: parseInt(id) } });
    res.status(200).json({ message: 'Notification supprimée' });
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de la suppression de la notification' });
  }
};

module.exports = {
  getNotificationsHandler,
  markAsReadHandler,
  markAllAsReadHandler,
  getUnreadCountHandler,
  deleteNotificationHandler,
};
