/**
 * Contrôleur d'authentification
 * Gère l'inscription, la connexion et le rafraîchissement des tokens
 */

const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { prisma } = require('../config/prisma');
const config = require('../config');
const logger = require('../config/logger');

/**
 * Inscription d'un nouvel utilisateur
 * @route   POST /auth/register
 * @desc    Crée un nouvel utilisateur avec email, password et role
 * @access  Public
 */
const register = async (req, res) => {
  try {
    const { email, password, fullName, full_name, role } = req.body;

    // Détermination du rôle : ADMIN reste bloqué
    const allowedRoles = ['CLIENT', 'DRIVER'];
    const normalizedRole = role?.toUpperCase();
    const userRole =
      normalizedRole && allowedRoles.includes(normalizedRole)
        ? normalizedRole
        : 'CLIENT';

    // Vérification si l'email existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Cet email est déjà utilisé',
      });
    }

    // Mot de passe par défaut si non fourni (compatibilité web)
    const userPassword = password || 'DefaultPass123!';
    const displayName = fullName || full_name || email.split('@')[0];

    // Hashage du mot de passe
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(userPassword, saltRounds);

    // Création de l'utilisateur
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName: displayName,
        role: userRole,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        emailVerified: true,
        createdAt: true,
      },
    });

    // Si le rôle est DRIVER, créer automatiquement le DriverProfile
    if (userRole === 'DRIVER') {
      await prisma.driverProfile.create({
        data: {
          userId: newUser.id,
          isAvailable: true,
          isOnline: true,
          rating: 0,
          totalDeliveries: 0,
          vehicleType: 'MOTORCYCLE',
          licenseNumber: '',
          experienceYears: 0,
          languages: [],
        },
      });
    }

    // Génération du token JWT
    const token = jwt.sign(
      {
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role,
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    res.status(201).json({
      message: 'Utilisateur créé avec succès',
      user: {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName,
        full_name: newUser.fullName,
        role: newUser.role,
      },
      token,
    });
  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);
    res.status(500).json({
      message: 'Erreur lors de la création de l\'utilisateur',
    });
  }
};

/**
 * Connexion d'un utilisateur
 * @route   POST /auth/login
 * @desc    Authentifie un utilisateur avec email et password
 * @access  Public
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Recherche de l'utilisateur
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({
        message: 'Email ou mot de passe incorrect',
      });
    }

    // Vérification si l'utilisateur est actif
    if (!user.isActive) {
      return res.status(403).json({
        message: 'Compte désactivé',
      });
    }

    // Vérification du mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Email ou mot de passe incorrect',
      });
    }

    // Génération du token JWT
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    // Création d'un refresh token (optionnel)
    const refreshToken = jwt.sign(
      {
        userId: user.id,
        type: 'refresh',
      },
      config.jwtRefreshSecret,
      { expiresIn: config.jwtRefreshExpiresIn }
    );

    // Sauvegarde du refresh token dans la base de données
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 jours
      },
    });

    res.status(200).json({
      message: 'Connexion réussie',
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        full_name: user.fullName,
        role: user.role,
        isActive: user.isActive,
      },
      token,
      refreshToken,
    });
  } catch (error) {
    console.error('Erreur lors de la connexion:', error);
    res.status(500).json({
      message: 'Erreur lors de la connexion',
    });
  }
};

/**
 * Rafraîchissement du token
 * @route   POST /auth/refresh
 * @desc    Génère un nouveau token JWT à partir d'un refresh token
 * @access  Public
 */
const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    // Vérification du refresh token
    const decoded = jwt.verify(refreshToken, config.jwtRefreshSecret);

    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        message: 'Token de rafraîchissement invalide',
      });
    }

    // Vérification si le refresh token existe dans la base de données
    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken) {
      return res.status(401).json({
        message: 'Token de rafraîchissement invalide',
      });
    }

    // Vérification si le token est expiré
    if (storedToken.expiresAt < new Date()) {
      await prisma.refreshToken.delete({
        where: { token: refreshToken },
      });
      return res.status(401).json({
        message: 'Token de rafraîchissement expiré',
      });
    }

    // Rotation du refresh token : supprimer l'ancien avant d'en créer un nouveau
    await prisma.refreshToken.delete({
      where: { id: storedToken.id },
    });

    // Génération d'un nouveau token JWT
    const newToken = jwt.sign(
      {
        userId: storedToken.user.id,
        email: storedToken.user.email,
        role: storedToken.user.role,
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    // Création d'un nouveau refresh token
    const newRefreshToken = jwt.sign(
      {
        userId: storedToken.user.id,
        type: 'refresh',
      },
      config.jwtRefreshSecret,
      { expiresIn: config.jwtRefreshExpiresIn }
    );

    // Sauvegarde du nouveau refresh token dans la base de données
    await prisma.refreshToken.create({
      data: {
        token: newRefreshToken,
        userId: storedToken.user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 jours
      },
    });

    res.status(200).json({
      message: 'Token rafraîchi avec succès',
      token: newToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    console.error('Erreur lors du rafraîchissement du token:', error);
    res.status(500).json({
      message: 'Erreur lors du rafraîchissement du token',
    });
  }
};

/**
 * Déconnexion
 * @route   POST /auth/logout
 * @desc    Supprime le refresh token de l'utilisateur
 * @access  Private
 */
const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (refreshToken) {
      // Suppression du refresh token de la base de données
      await prisma.refreshToken.deleteMany({
        where: { token: refreshToken },
      });
    }

    res.status(200).json({
      message: 'Déconnexion réussie',
    });
  } catch (error) {
    console.error('Erreur lors de la déconnexion:', error);
    res.status(500).json({
      message: 'Erreur lors de la déconnexion',
    });
  }
};

/**
 * Obtenir le profil de l'utilisateur connecté
 * @route   GET /auth/me
 * @desc    Retourne les informations de l'utilisateur connecté
 * @access  Private
 */
const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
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

    if (!user) {
      return res.status(404).json({
        message: 'Utilisateur non trouvé',
      });
    }

    res.status(200).json({
      user,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du profil:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération du profil',
    });
  }
};

/**
 * Demande de réinitialisation de mot de passe
 * @route   POST /auth/forgot-password
 * @access  Public
 */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Toujours retourner le même message pour ne pas révéler si l'email existe
    const message = 'Si cet email existe, un lien a été envoyé';

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(200).json({ message });
    }

    // Invalide les anciens tokens non utilisés
    await prisma.passwordResetToken.updateMany({
      where: { userId: user.id, used: false },
      data: { used: true },
    });

    // Génère un nouveau token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 heure

    await prisma.passwordResetToken.create({
      data: {
        token,
        userId: user.id,
        expiresAt,
      },
    });

    logger.info({ resetToken: token, userId: user.id }, 'PASSWORD RESET TOKEN — à envoyer par email');

    res.status(200).json({ message });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      message: 'Erreur lors de la demande de réinitialisation',
    });
  }
};

/**
 * Réinitialisation du mot de passe avec un token
 * @route   POST /auth/reset-password
 * @access  Public
 */
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    // Cherche le token valide
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
    });

    if (!resetToken || resetToken.used || resetToken.expiresAt < new Date()) {
      return res.status(400).json({
        message: 'Token invalide ou expiré',
      });
    }

    // Hash le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Met à jour le mot de passe de l'utilisateur
    await prisma.user.update({
      where: { id: resetToken.userId },
      data: { password: hashedPassword },
    });

    // Marque le token comme utilisé
    await prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { used: true },
    });

    // Invalide tous les refresh tokens (forcer reconnexion)
    await prisma.refreshToken.deleteMany({
      where: { userId: resetToken.userId },
    });

    res.status(200).json({
      message: 'Mot de passe réinitialisé avec succès',
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      message: 'Erreur lors de la réinitialisation du mot de passe',
    });
  }
};

/**
 * Vérification d'email (mode dev uniquement)
 * @route   POST /auth/verify-email
 * @access  Private
 */
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;

    if (token === '123456') {
      await prisma.user.update({
        where: { id: req.user.userId },
        data: { emailVerified: true },
      });

      return res.status(200).json({
        message: 'Email vérifié avec succès',
      });
    }

    res.status(400).json({
      message: 'Code de vérification invalide',
    });
  } catch (error) {
    logger.error(error);
    res.status(500).json({
      message: 'Erreur lors de la vérification de l\'email',
    });
  }
};

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  getProfile,
  forgotPassword,
  resetPassword,
  verifyEmail,
};
