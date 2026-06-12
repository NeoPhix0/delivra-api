/**
 * Middleware de validation générique Zod
 * Valide req.body contre un schéma Zod passé en paramètre
 */

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const issues = result.error.errors || result.error.issues || [];
    return res.status(400).json({
      message: 'Données invalides',
      errors: issues.map((e) => ({
        field: (e.path || []).join('.'),
        message: e.message,
      })),
    });
  }

  // Remplace req.body par les données parsées et nettoyées par Zod
  req.body = result.data;
  next();
};

module.exports = { validate };