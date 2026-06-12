/**
 * Service User
 * Logique métier pour la gestion du profil utilisateur
 */

const bcrypt = require('bcrypt');
const { prisma } = require('../config/prisma');

/**
 * Récupère le profil complet de l'utilisateur (sans password)
 */
const getUserProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      avatar: true,
      isActive: true,
      emailVerified: true,
      createdAt: true,
      updatedAt: true,
      driverProfile: true,
    },
  });

  return user;
};

/**
 * Met à jour les champs du profil utilisateur
 */
const updateUserProfile = async (userId, data) => {
  const updateData = {};
  if (data.fullName !== undefined) updateData.fullName = data.fullName;
  if (data.phone !== undefined) updateData.phone = data.phone;
  if (data.avatar !== undefined) updateData.avatar = data.avatar;

  const user = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      role: true,
      avatar: true,
      isActive: true,
      emailVerified: true,
      createdAt: true,
      updatedAt: true,
      driverProfile: true,
    },
  });

  return user;
};

/**
 * Change le mot de passe de l'utilisateur
 */
const changePassword = async (userId, oldPassword, newPassword) => {
  // Récupère l'utilisateur avec son hash
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, password: true },
  });

  if (!user) {
    throw new Error('Utilisateur non trouvé');
  }

  // Vérifie l'ancien mot de passe
  const isValid = await bcrypt.compare(oldPassword, user.password);
  if (!isValid) {
    throw new Error('Ancien mot de passe incorrect');
  }

  // Hash le nouveau mot de passe
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Met à jour le mot de passe
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword },
  });

  // Invalide tous les refresh tokens (forcer reconnexion)
  await prisma.refreshToken.deleteMany({
    where: { userId },
  });
};

/**
 * Supprime le compte utilisateur (soft delete — isActive = false)
 */
const deleteAccount = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error('Utilisateur non trouvé');
  }

  await prisma.user.update({
    where: { id: userId },
    data: { isActive: false },
  });
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  changePassword,
  deleteAccount,
};
