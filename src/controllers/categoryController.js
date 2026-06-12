/**
 * Contrôleur Category
 * Gère les requêtes HTTP pour les catégories de livraison
 */

const logger = require('../config/logger');
const {
  getAllCategories,
  getPopularCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../services/categoryService');

/**
 * Récupère toutes les catégories actives
 * @route   GET /categories
 * @access  Public
 */
const getAllCategoriesHandler = async (req, res) => {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const categories = await getAllCategories();

    const data = categories.map((cat) => ({
      ...cat,
      image: cat.image ? `${baseUrl}${cat.image}` : null,
    }));

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des catégories',
    });
  }
};

/**
 * Récupère les 5 catégories les plus populaires
 * @route   GET /categories/popular
 * @access  Public
 */
const getPopularCategoriesHandler = async (req, res) => {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const categories = await getPopularCategories();

    const data = categories.map((cat) => ({
      ...cat,
      image: cat.image ? `${baseUrl}${cat.image}` : null,
    }));

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des catégories populaires',
    });
  }
};

/**
 * Récupère une catégorie par ID
 * @route   GET /categories/:id
 * @access  Public
 */
const getCategoryByIdHandler = async (req, res) => {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const category = await getCategoryById(req.params.id);

    const data = {
      ...category,
      image: category.image ? `${baseUrl}${category.image}` : null,
    };

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Catégorie non trouvée') {
      return res.status(404).json({
        success: false,
        message: 'Catégorie non trouvée',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la catégorie',
    });
  }
};

/**
 * Crée une nouvelle catégorie
 * @route   POST /categories
 * @access  Private (ADMIN)
 */
const createCategoryHandler = async (req, res) => {
  try {
    const category = await createCategory(req.body);

    res.status(201).json({
      success: true,
      data: category,
      message: 'Catégorie créée avec succès',
    });
  } catch (error) {
    logger.error(error);
    if (error.code === 'P2002') {
      return res.status(400).json({
        success: false,
        message: 'Une catégorie avec ce nom existe déjà',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la catégorie',
    });
  }
};

/**
 * Met à jour une catégorie
 * @route   PUT /categories/:id
 * @access  Private (ADMIN)
 */
const updateCategoryHandler = async (req, res) => {
  try {
    const category = await updateCategory(req.params.id, req.body);

    res.status(200).json({
      success: true,
      data: category,
      message: 'Catégorie mise à jour avec succès',
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Catégorie non trouvée') {
      return res.status(404).json({
        success: false,
        message: 'Catégorie non trouvée',
      });
    }
    if (error.code === 'P2002') {
      return res.status(400).json({
        success: false,
        message: 'Une catégorie avec ce nom existe déjà',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la catégorie',
    });
  }
};

/**
 * Supprime une catégorie (soft delete)
 * @route   DELETE /categories/:id
 * @access  Private (ADMIN)
 */
const deleteCategoryHandler = async (req, res) => {
  try {
    const category = await deleteCategory(req.params.id);

    res.status(200).json({
      success: true,
      data: category,
      message: 'Catégorie supprimée avec succès',
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Catégorie non trouvée') {
      return res.status(404).json({
        success: false,
        message: 'Catégorie non trouvée',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la catégorie',
    });
  }
};

module.exports = {
  getAllCategoriesHandler,
  getPopularCategoriesHandler,
  getCategoryByIdHandler,
  createCategoryHandler,
  updateCategoryHandler,
  deleteCategoryHandler,
};