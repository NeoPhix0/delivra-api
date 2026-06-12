/**
 * Routes Notification
 * Définit les endpoints pour la gestion des notifications
 */

const express = require('express');
const router = express.Router();
const {
  getNotificationsHandler,
  markAsReadHandler,
  markAllAsReadHandler,
  getUnreadCountHandler,
  deleteNotificationHandler,
} = require('../controllers/notificationController');
const { authenticate } = require('../middlewares/authMiddleware');

// Toutes les routes notification nécessitent authentification
router.use(authenticate);

/**
 * ATTENTION : /read-all et /unread-count doivent être déclarées
 * AVANT /:id/read pour éviter qu'Express interprète
 * 'read-all' et 'unread-count' comme un paramètre :id
 */

/**
 * @route   PATCH /notifications/read-all
 * @desc    Marque toutes les notifications comme lues
 * @access  Private
 */
router.patch('/read-all', markAllAsReadHandler);

/**
 * @route   GET /notifications/unread-count
 * @desc    Nombre de notifications non lues
 * @access  Private
 */
router.get('/unread-count', getUnreadCountHandler);

/**
 * @route   GET /notifications
 * @desc    Liste des notifications de l'utilisateur
 * @access  Private
 */
router.get('/', getNotificationsHandler);

/**
 * @route   PATCH /notifications/:id/read
 * @desc    Marque une notification comme lue
 * @access  Private
 */
router.patch('/:id/read', markAsReadHandler);

/**
 * @route   DELETE /notifications/:id
 * @desc    Supprime une notification
 * @access  Private
 */
router.delete('/:id', deleteNotificationHandler);

module.exports = router;
