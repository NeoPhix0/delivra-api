/**
 * Contrôleur Admin
 * Gère les requêtes HTTP pour l'administration
 */

const logger = require('../config/logger');
const {
  getDashboard,
  getUsers,
  blockUser,
  unblockUser,
  deleteUser,
  getOrders,
  updateOrderStatus,
} = require('../services/adminService');

/**
 * Tableau de bord admin
 * @route   GET /admin/dashboard
 * @access  Private (ADMIN)
 */
const getDashboardHandler = async (req, res) => {
  try {
    const dashboard = await getDashboard();

    res.status(200).json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du tableau de bord',
    });
  }
};

/**
 * Liste des utilisateurs avec pagination
 * @route   GET /admin/users
 * @access  Private (ADMIN)
 */
const getUsersHandler = async (req, res) => {
  try {
    const { role, page, limit } = req.query;
    const result = await getUsers({ role, page: parseInt(page) || 1, limit: parseInt(limit) || 20 });

    res.status(200).json({
      success: true,
      data: {
        users: result.users,
        pagination: result.pagination,
      },
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des utilisateurs',
    });
  }
};

/**
 * Bloquer un utilisateur
 * @route   POST /admin/users/:id/block
 * @access  Private (ADMIN)
 */
const blockUserHandler = async (req, res) => {
  try {
    await blockUser(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Utilisateur bloqué avec succès',
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Utilisateur non trouvé') {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors du blocage de l\'utilisateur',
    });
  }
};

/**
 * Débloquer un utilisateur
 * @route   POST /admin/users/:id/unblock
 * @access  Private (ADMIN)
 */
const unblockUserHandler = async (req, res) => {
  try {
    await unblockUser(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Utilisateur débloqué avec succès',
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Utilisateur non trouvé') {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors du déblocage de l\'utilisateur',
    });
  }
};

/**
 * Supprimer un utilisateur (hard delete)
 * @route   DELETE /admin/users/:id
 * @access  Private (ADMIN)
 */
const deleteUserHandler = async (req, res) => {
  try {
    await deleteUser(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Utilisateur supprimé avec succès',
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Utilisateur non trouvé') {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de l\'utilisateur',
    });
  }
};

/**
 * Liste des commandes avec pagination
 * @route   GET /admin/orders
 * @access  Private (ADMIN)
 */
const getOrdersHandler = async (req, res) => {
  try {
    const { status, page, limit } = req.query;
    const result = await getOrders({ status, page: parseInt(page) || 1, limit: parseInt(limit) || 20 });

    res.status(200).json({
      success: true,
      data: {
        orders: result.orders,
        pagination: result.pagination,
      },
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des commandes',
    });
  }
};

/**
 * Mettre à jour le statut d'une commande
 * @route   PUT /admin/orders/:id/status
 * @access  Private (ADMIN)
 */
const updateOrderStatusHandler = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Le champ status est requis',
      });
    }

    const order = await updateOrderStatus(req.params.id, status);

    res.status(200).json({
      success: true,
      data: order,
      message: 'Statut mis à jour avec succès',
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Commande non trouvée') {
      return res.status(404).json({
        success: false,
        message: 'Commande non trouvée',
      });
    }
    if (error.message === 'Statut invalide') {
      return res.status(400).json({
        success: false,
        message: 'Statut invalide',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut',
    });
  }
};

/**
 * Récupère les transactions
 * @route   GET /admin/transactions
 */
const getTransactionsHandler = async (req, res) => {
  try {
    res.status(200).json([]);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de la récupération des transactions' });
  }
};

/**
 * Récupère les stats système
 * @route   GET /admin/system-stats
 */
const getSystemStatsHandler = async (req, res) => {
  try {
    res.status(200).json({
      server_status: 'healthy',
      database_status: 'healthy',
      uptime: process.uptime(),
      memory_usage: process.memoryUsage().heapUsed,
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de la récupération des stats système' });
  }
};

module.exports = {
  getDashboardHandler,
  getUsersHandler,
  blockUserHandler,
  unblockUserHandler,
  deleteUserHandler,
  getOrdersHandler,
  updateOrderStatusHandler,
  getTransactionsHandler,
  getSystemStatsHandler,
};
