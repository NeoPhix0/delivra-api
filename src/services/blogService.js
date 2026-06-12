/**
 * Blog Service
 * Business logic for managing blog posts
 */

const { prisma } = require('../config/prisma');

/**
 * Get all blog posts
 */
const getAllPosts = async () => {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { createdAt: 'desc' },
  });
  return posts;
};

/**
 * Create a new blog post
 */
const createPost = async (data) => {
  const post = await prisma.blogPost.create({
    data: {
      title: data.title,
      body: data.body,
      image: data.image || null,
      published: data.published !== undefined ? data.published : false,
    },
  });
  return post;
};

/**
 * Update a blog post
 */
const updatePost = async (id, data) => {
  const postId = parseInt(id, 10);
  const updateData = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.body !== undefined) updateData.body = data.body;
  if (data.image !== undefined) updateData.image = data.image;
  if (data.published !== undefined) updateData.published = data.published;

  const post = await prisma.blogPost.update({
    where: { id: postId },
    data: updateData,
  });
  return post;
};

/**
 * Delete a blog post
 */
const deletePost = async (id) => {
  const postId = parseInt(id, 10);
  await prisma.blogPost.delete({
    where: { id: postId },
  });
  return { message: 'Post deleted' };
};

module.exports = {
  getAllPosts,
  createPost,
  updatePost,
  deletePost,
};