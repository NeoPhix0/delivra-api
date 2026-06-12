/**
 * Routes Category
 * Définit les endpoints pour la gestion des catégories de livraison
 */

const express = require('express');
const router = express.Router();
const {
  getAllCategoriesHandler,
  getPopularCategoriesHandler,
  getCategoryByIdHandler,
  createCategoryHandler,
  updateCategoryHandler,
  deleteCategoryHandler,
} = require('../controllers/categoryController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

/**
 * @route   GET /categories
 * @desc    Récupère toutes les catégories actives
 * @access  Public
 */
router.get('/', getAllCategoriesHandler);

/**
 * @route   GET /categories/popular
 * @desc    Récupère les 5 catégories les plus populaires
 * @access  Public
 */
router.get('/popular', getPopularCategoriesHandler);

/**
 * @route   GET /categories/:id
 * @desc    Récupère une catégorie par ID
 * @access  Public
 */
router.get('/:id', getCategoryByIdHandler);

/**
 * @route   POST /categories
 * @desc    Crée une nouvelle catégorie
 * @access  Private (ADMIN)
 */
router.post('/', authenticate, authorize('ADMIN'), createCategoryHandler);

/**
 * @route   PUT /categories/:id
 * @desc    Met à jour une catégorie
 * @access  Private (ADMIN)
 */
router.put('/:id', authenticate, authorize('ADMIN'), updateCategoryHandler);

/**
 * @route   DELETE /categories/:id
 * @desc    Supprime une catégorie (soft delete)
 * @access  Private (ADMIN)
 */
router.delete('/:id', authenticate, authorize('ADMIN'), deleteCategoryHandler);

module.exports = router;