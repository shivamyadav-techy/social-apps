// Shapes a post for the client. The image bytes are never sent in the feed;
// the client loads them from a separate, cacheable URL.
export function serializePost(post) {
  return {
    id: String(post._id),
    username: post.username,
    text: post.text,
    imagePath: post.image?.contentType ? `/api/posts/${post._id}/image` : null,
    createdAt: post.createdAt,
    likesCount: post.likesCount,
    commentsCount: post.commentsCount,
    likedBy: post.likes.map((like) => like.username),
    comments: post.comments.map((c) => ({
      id: String(c._id),
      username: c.username,
      text: c.text,
      createdAt: c.createdAt,
    })),
  };
}
