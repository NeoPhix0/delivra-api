/**
 * Routes d'authentification
 * Définit les endpoints pour l'inscription, la connexion et la gestion des tokens
 */

const express = require('express');
const router = express.Router();
const {
  register,
  login,
  refreshToken,
  logout,
  getProfile,
  forgotPassword,
  resetPassword,
  verifyEmail,
} = require('../controllers/authController');
const { authenticate } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validateMiddleware');
const {
  registerSchema,
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require('../validators/authValidator');

/**
 * @route   POST /auth/register
 * @desc    Inscription d'un nouvel utilisateur
 * @access  Public
 */
router.post('/register', validate(registerSchema), register);

/**
 * @route   POST /auth/login
 * @desc    Connexion d'un utilisateur
 * @access  Public
 */
router.post('/login', validate(loginSchema), login);

/**
 * @route   POST /auth/refresh
 * @desc    Rafraîchissement du token JWT
 * @access  Public
 */
router.post('/refresh', validate(refreshSchema), refreshToken);

/**
 * @route   POST /auth/logout
 * @desc    Déconnexion d'un utilisateur
 * @access  Private
 */
router.post('/logout', authenticate, logout);

/**
 * @route   GET /auth/me
 * @desc    Obtenir le profil de l'utilisateur connecté
 * @access  Private
 */
router.get('/me', authenticate, getProfile);

/**
 * @route   POST /auth/forgot-password
 * @desc    Demande de réinitialisation de mot de passe
 * @access  Public
 */
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword);

/**
 * @route   POST /auth/reset-password
 * @desc    Réinitialisation du mot de passe
 * @access  Public
 */
router.post('/reset-password', validate(resetPasswordSchema), resetPassword);

/**
 * @route   POST /auth/verify-email
 * @desc    Vérification d'email (mode dev)
 * @access  Private
 */
router.post('/verify-email', authenticate, verifyEmail);

module.exports = router;
