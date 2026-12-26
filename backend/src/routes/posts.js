import { Router } from 'express';
import mongoose from 'mongoose';
import Post from '../models/Post.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { serializePost } from '../utils/serializePost.js';
import { httpError } from '../utils/httpError.js';

const router = Router();

router.param('id', (req, res, next, id) => {
  next(mongoose.isValidObjectId(id) ? undefined : httpError(404, 'Post not found'));
});

/**
 * GET /api/posts?limit=5&cursor=<postId>
 * Public feed, newest first. A cursor (instead of page numbers) means no post
 * is repeated or skipped when new ones arrive while the user is scrolling.
 */
router.get('/', async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 5, 1), 20);
  const { cursor } = req.query;
  const filter = mongoose.isValidObjectId(cursor) ? { _id: { $lt: cursor } } : {};

  const docs = await Post.find(filter)
    .select('-image.data')
    .sort({ _id: -1 })
    .limit(limit + 1) // one extra tells us whether there is a next page
    .lean();

  const hasMore = docs.length > limit;
  const posts = docs.slice(0, limit).map(serializePost);

  res.json({ posts, hasMore, nextCursor: hasMore ? posts.at(-1).id : null });
});

router.get('/:id/image', async (req, res) => {
  const post = await Post.findById(req.params.id).select('image');
  if (!post?.image?.data) throw httpError(404, 'Image not found');
  res.set({
    'Content-Type': post.image.contentType,
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  });
  res.send(post.image.data);
});

router.post('/', requireAuth, uploadImage, async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text && !req.file) throw httpError(400, 'Write something or add an image');

  const post = await Post.create({
    author: req.user.id,
    username: req.user.username,
    text,
    image: req.file && { data: req.file.buffer, contentType: req.file.mimetype },
  });
  res.status(201).json(serializePost(post));
});

// Toggle like. Each update is atomic, so double clicks cannot create duplicates.
router.post('/:id/like', requireAuth, async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const options = { returnDocument: 'after', projection: { 'image.data': 0 } };

  let post = await Post.findOneAndUpdate(
    { _id: id, 'likes.user': { $ne: userId } },
    { $push: { likes: { user: userId, username: req.user.username } }, $inc: { likesCount: 1 } },
    options
  );

  // Nothing matched: the user had already liked it, so remove the like
  post ??= await Post.findOneAndUpdate(
    { _id: id, 'likes.user': userId },
    { $pull: { likes: { user: userId } }, $inc: { likesCount: -1 } },
    options
  );

  if (!post) throw httpError(404, 'Post not found');
  res.json(serializePost(post));
});

router.post('/:id/comments', requireAuth, async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) throw httpError(400, 'Comment cannot be empty');
  if (text.length > 500) throw httpError(400, 'Comment is too long (max 500)');

  const post = await Post.findByIdAndUpdate(
    req.params.id,
    {
      $push: { comments: { user: req.user.id, username: req.user.username, text } },
      $inc: { commentsCount: 1 },
    },
    { returnDocument: 'after', projection: { 'image.data': 0 } }
  );

  if (!post) throw httpError(404, 'Post not found');
  res.status(201).json(serializePost(post));
});

export default router;
