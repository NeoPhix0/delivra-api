/**
 * Contrôleur Utilisateur
 * Gère les requêtes HTTP pour le profil utilisateur
 */

const logger = require('../config/logger');
const {
  getUserProfile,
  updateUserProfile,
  changePassword,
  deleteAccount,
} = require('../services/userService');

/**
 * Récupère le profil de l'utilisateur connecté
 * @route   GET /user/profile
 */
const getProfileHandler = async (req, res) => {
  try {
    const user = await getUserProfile(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé',
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du profil',
    });
  }
};

/**
 * Met à jour le profil de l'utilisateur connecté
 * @route   PUT /user/profile
 */
const updateProfileHandler = async (req, res) => {
  try {
    const user = await updateUserProfile(req.user.userId, req.body);

    res.status(200).json({
      success: true,
      data: user,
      message: 'Profil mis à jour avec succès',
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du profil',
    });
  }
};

/**
 * Change le mot de passe de l'utilisateur connecté
 * @route   PUT /user/change-password
 */
const changePasswordHandler = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    await changePassword(req.user.userId, oldPassword, newPassword);

    res.status(200).json({
      success: true,
      message: 'Mot de passe modifié avec succès',
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Ancien mot de passe incorrect') {
      return res.status(400).json({
        success: false,
        message: 'Ancien mot de passe incorrect',
      });
    }
    res.status(500).json({
      success: false,
      message: 'Erreur lors du changement de mot de passe',
    });
  }
};

/**
 * Supprime le compte de l'utilisateur connecté (soft delete)
 * @route   DELETE /user/account
 */
const deleteAccountHandler = async (req, res) => {
  try {
    await deleteAccount(req.user.userId);

    res.status(200).json({
      success: true,
      message: 'Compte supprimé avec succès',
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du compte',
    });
  }
};

/**
 * Upload de photo de profil (stub)
 * @route   POST /users/profile-picture
 */
const uploadProfilePictureHandler = async (req, res) => {
  try {
    res.status(200).json({
      url: 'https://via.placeholder.com/150',
      message: 'Photo de profil mise à jour',
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de l\'upload de la photo' });
  }
};

module.exports = {
  getProfileHandler,
  updateProfileHandler,
  changePasswordHandler,
  deleteAccountHandler,
  uploadProfilePictureHandler,
};
