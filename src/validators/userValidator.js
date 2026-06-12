/**
 * Schémas de validation Zod pour le profil utilisateur
 */

const { z } = require('zod');

const updateProfileSchema = z.object({
  fullName: z
    .string()
    .min(2, 'Le nom complet doit contenir au moins 2 caractères')
    .max(100, 'Le nom complet ne peut pas dépasser 100 caractères')
    .optional(),
  phone: z.string().optional(),
  avatar: z.string().url('Avatar doit être une URL valide').optional(),
});

const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, 'L\'ancien mot de passe est requis'),
  newPassword: z
    .string()
    .min(8, 'Le nouveau mot de passe doit contenir au moins 8 caractères'),
});

module.exports = {
  updateProfileSchema,
  changePasswordSchema,
};