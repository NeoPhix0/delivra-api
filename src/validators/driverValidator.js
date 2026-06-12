/**
 * Schémas de validation Zod pour les routes chauffeur
 */

const { z } = require('zod');

const updateStatusSchema = z.object({
  status: z.enum(
    ['picked_up', 'on_the_way', 'delivered'],
    {
      message: "Statut invalide. Valeurs autorisées : picked_up, on_the_way, delivered",
    }
  ),
});

module.exports = {
  updateStatusSchema,
};