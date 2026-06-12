/**
 * Service Category
 * Logique métier pour la gestion des catégories de livraison
 */

const { prisma } = require('../config/prisma');

/**
 * Récupère toutes les catégories actives
 */
const getAllCategories = async () => {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });

  return categories;
};

/**
 * Récupère les 5 catégories les plus populaires (par nombre de livraisons)
 */
const getPopularCategories = async () => {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: { deliveries: true },
      },
    },
    orderBy: {
      deliveries: {
        _count: 'desc',
      },
    },
    take: 5,
  });

  return categories;
};

/**
 * Récupère une catégorie par son ID
 */
const getCategoryById = async (id) => {
  const categoryId = parseInt(id, 10);

  if (isNaN(categoryId)) {
    throw new Error('Catégorie non trouvée');
  }

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!category) {
    throw new Error('Catégorie non trouvée');
  }

  return category;
};

/**
 * Crée une nouvelle catégorie
 */
const createCategory = async (data) => {
  const category = await prisma.category.create({
    data: {
      name: data.name.trim(),
      displayName: data.displayName.trim(),
      description: data.description ? data.description.trim() : null,
      icon: data.icon || null,
      color: data.color || null,
      pricePerKm: data.pricePerKm || 0,
    },
  });

  return category;
};

/**
 * Met à jour une catégorie
 */
const updateCategory = async (id, data) => {
  const categoryId = parseInt(id, 10);

  if (isNaN(categoryId)) {
    throw new Error('Catégorie non trouvée');
  }

  const existing = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!existing) {
    throw new Error('Catégorie non trouvée');
  }

  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name.trim();
  if (data.displayName !== undefined) updateData.displayName = data.displayName.trim();
  if (data.description !== undefined) updateData.description = data.description ? data.description.trim() : null;
  if (data.icon !== undefined) updateData.icon = data.icon;
  if (data.color !== undefined) updateData.color = data.color;
  if (data.pricePerKm !== undefined) updateData.pricePerKm = data.pricePerKm;
  if (data.isActive !== undefined) updateData.isActive = data.isActive;

  const category = await prisma.category.update({
    where: { id: categoryId },
    data: updateData,
  });

  return category;
};

/**
 * Supprime une catégorie (soft delete — isActive = false)
 */
const deleteCategory = async (id) => {
  const categoryId = parseInt(id, 10);

  if (isNaN(categoryId)) {
    throw new Error('Catégorie non trouvée');
  }

  const existing = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!existing) {
    throw new Error('Catégorie non trouvée');
  }

  const category = await prisma.category.update({
    where: { id: categoryId },
    data: { isActive: false },
  });

  return category;
};

module.exports = {
  getAllCategories,
  getPopularCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};