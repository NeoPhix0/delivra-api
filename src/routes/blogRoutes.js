/**
 * Routes Blog
 * Définit les endpoints pour les articles de blog
 */

const express = require('express');
const router = express.Router();
const {
  getPostsHandler,
  createPostHandler,
  updatePostHandler,
  deletePostHandler,
} = require('../controllers/blogController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

/**
 * @route   GET /blog/posts
 * @desc    Liste des articles
 * @access  Public
 */
router.get('/', getPostsHandler);

/**
 * @route   POST /blog/posts
 * @desc    Créer un article
 * @access  Private (ADMIN)
 */
router.post('/', authenticate, authorize('ADMIN'), createPostHandler);

/**
 * @route   PATCH /blog/posts/:id
 * @desc    Modifier un article
 * @access  Private (ADMIN)
 */
router.patch('/:id', authenticate, authorize('ADMIN'), updatePostHandler);

/**
 * @route   DELETE /blog/posts/:id
 * @desc    Supprimer un article
 * @access  Private (ADMIN)
 */
router.delete('/:id', authenticate, authorize('ADMIN'), deletePostHandler);

module.exports = router;