/**
 * Routes Utilisateur
 * Définit les endpoints pour la gestion du profil utilisateur
 */

const express = require('express');
const router = express.Router();
const {
  getProfileHandler,
  updateProfileHandler,
  changePasswordHandler,
  deleteAccountHandler,
  uploadProfilePictureHandler,
} = require('../controllers/userController');
const { authenticate } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validateMiddleware');
const {
  updateProfileSchema,
  changePasswordSchema,
} = require('../validators/userValidator');

// Toutes les routes user nécessitent authentification
router.use(authenticate);

/**
 * @route   GET /user/profile
 * @desc    Récupère le profil de l'utilisateur connecté
 * @access  Private
 */
router.get('/profile', getProfileHandler);

/**
 * @route   PUT /user/profile
 * @desc    Met à jour le profil de l'utilisateur connecté
 * @access  Private
 */
router.put('/profile', validate(updateProfileSchema), updateProfileHandler);

/**
 * @route   POST /users/profile-picture
 * @desc    Upload de photo de profil
 * @access  Private
 */
router.post('/profile-picture', uploadProfilePictureHandler);

/**
 * @route   PUT /user/change-password
 * @desc    Change le mot de passe de l'utilisateur connecté
 * @access  Private
 */
router.put('/change-password', validate(changePasswordSchema), changePasswordHandler);

/**
 * @route   DELETE /user/account
 * @desc    Supprime le compte de l'utilisateur connecté (soft delete)
 * @access  Private
 */
router.delete('/account', deleteAccountHandler);

module.exports = router;
