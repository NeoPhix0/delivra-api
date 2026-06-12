/**
 * Contrôleur Blog
 * Gère les requêtes HTTP pour les articles de blog
 */

const logger = require('../config/logger');
const blogService = require('../services/blogService');

const getPostsHandler = async (req, res) => {
  try {
    const posts = await blogService.getAllPosts();
    res.status(200).json(posts);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de la récupération des articles' });
  }
};

const createPostHandler = async (req, res) => {
  try {
    const post = await blogService.createPost(req.body);
    res.status(201).json(post);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de la création de l\'article' });
  }
};

const updatePostHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await blogService.updatePost(id, req.body);
    res.status(200).json(post);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de la mise à jour de l\'article' });
  }
};

const deletePostHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await blogService.deletePost(id);
    res.status(200).json(result);
  } catch (error) {
    logger.error(error);
    res.status(500).json({ message: 'Erreur lors de la suppression de l\'article' });
  }
};

module.exports = {
  getPostsHandler,
  createPostHandler,
  updatePostHandler,
  deletePostHandler,
};