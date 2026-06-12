/**
 * Routes Admin
 * Définit les endpoints pour l'administration
 */

const express = require('express');
const router = express.Router();
const {
  getDashboardHandler,
  getUsersHandler,
  blockUserHandler,
  unblockUserHandler,
  deleteUserHandler,
  getOrdersHandler,
  updateOrderStatusHandler,
  getTransactionsHandler,
  getSystemStatsHandler,
} = require('../controllers/adminController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

// Toutes les routes admin nécessitent authentification + rôle ADMIN
router.use(authenticate, authorize('ADMIN'));

/**
 * @route   GET /admin/dashboard
 * @desc    Tableau de bord admin
 * @access  Private (ADMIN)
 */
router.get('/dashboard', getDashboardHandler);

/**
 * @route   GET /admin/users
 * @desc    Liste des utilisateurs avec pagination
 * @access  Private (ADMIN)
 */
router.get('/users', getUsersHandler);

/**
 * @route   POST /admin/users/:id/block
 * @desc    Bloquer un utilisateur
 * @access  Private (ADMIN)
 */
router.post('/users/:id/block', blockUserHandler);

/**
 * @route   POST /admin/users/:id/unblock
 * @desc    Débloquer un utilisateur
 * @access  Private (ADMIN)
 */
router.post('/users/:id/unblock', unblockUserHandler);

/**
 * @route   DELETE /admin/users/:id
 * @desc    Supprimer un utilisateur (hard delete)
 * @access  Private (ADMIN)
 */
router.delete('/users/:id', deleteUserHandler);

/**
 * @route   GET /admin/orders
 * @desc    Liste des commandes avec pagination
 * @access  Private (ADMIN)
 */
router.get('/orders', getOrdersHandler);

/**
 * @route   PUT /admin/orders/:id/status
 * @desc    Mettre à jour le statut d'une commande
 * @access  Private (ADMIN)
 */
router.put('/orders/:id/status', updateOrderStatusHandler);

/**
 * @route   GET /admin/transactions
 * @desc    Liste des transactions
 * @access  Private (ADMIN)
 */
router.get('/transactions', getTransactionsHandler);

/**
 * @route   GET /admin/system-stats
 * @desc    Statistiques système
 * @access  Private (ADMIN)
 */
router.get('/system-stats', getSystemStatsHandler);

module.exports = router;
