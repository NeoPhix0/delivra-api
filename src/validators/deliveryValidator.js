/**
 * Schémas de validation Zod pour les livraisons
 */

const { z } = require('zod');

const createDeliverySchema = z.object({
  pickupAddress: z
    .string()
    .min(1, "L'adresse de récupération est requise")
    .max(500, "L'adresse de récupération ne peut pas dépasser 500 caractères"),
  deliveryAddress: z
    .string()
    .min(1, "L'adresse de livraison est requise")
    .max(500, "L'adresse de livraison ne peut pas dépasser 500 caractères"),
  pickupLat: z
    .union([z.number(), z.string().transform(Number)])
    .optional(),
  pickupLng: z
    .union([z.number(), z.string().transform(Number)])
    .optional(),
  deliveryLat: z
    .union([z.number(), z.string().transform(Number)])
    .optional(),
  deliveryLng: z
    .union([z.number(), z.string().transform(Number)])
    .optional(),
  notes: z
    .string()
    .max(1000, 'Les notes ne peuvent pas dépasser 1000 caractères')
    .optional(),
  categoryId: z
    .number()
    .optional(),
  pickupPhone: z
    .string()
    .optional(),
  deliveryPhone: z
    .string()
    .optional(),
  weight: z
    .number()
    .optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(
    ['PENDING', 'ACCEPTED', 'PICKED_UP', 'ON_THE_WAY', 'DELIVERED', 'CANCELLED'],
    { message: 'Statut invalide. Valeurs autorisées : PENDING, ACCEPTED, PICKED_UP, ON_THE_WAY, DELIVERED, CANCELLED' }
  ),
});

module.exports = {
  createDeliverySchema,
  updateStatusSchema,
};