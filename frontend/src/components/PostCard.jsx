import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Card, CardContent, CardHeader, Collapse, Divider, Tooltip, Typography } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import UserAvatar from './UserAvatar.jsx';
import CommentSection from './CommentSection.jsx';
import { api, API_URL } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { timeAgo } from '../utils/format.js';

export default function PostCard({ post, onChange, onError }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const pending = useRef(false);
  const liked = Boolean(user) && post.likedBy.includes(user.username);

  const toggleLike = async () => {
    if (!user) return navigate('/login');
    if (pending.current) return;
    pending.current = true;

    // Optimistic update: the UI changes instantly, then the server confirms
    const likedBy = liked ? post.likedBy.filter((n) => n !== user.username) : [...post.likedBy, user.username];
    onChange({ ...post, likedBy, likesCount: likedBy.length });

    try {
      onChange(await api(`/posts/${post.id}/like`, { method: 'POST' }));
    } catch (err) {
      onChange(post); // roll back
      onError(err.message);
    } finally {
      pending.current = false;
    }
  };

  const addComment = async (text) => {
    try {
      onChange(await api(`/posts/${post.id}/comments`, { method: 'POST', body: { text } }));
      return true;
    } catch (err) {
      onError(err.message);
      return false;
    }
  };

  const toggleComments = () => (user ? setShowComments((open) => !open) : navigate('/login'));

  return (
    <Card component="article">
      <CardHeader
        avatar={<UserAvatar name={post.username} />}
        title={<Typography sx={{ fontWeight: 700 }}>{post.username}</Typography>}
        subheader={
          <>
            @{post.username}
            <br />
            {timeAgo(post.createdAt)}
          </>
        }
      />
      {post.text && (
        <CardContent sx={{ pt: 0 }}>
          <Typography sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{post.text}</Typography>
        </CardContent>
      )}
      {post.imagePath && (
        <Box
          component="img"
          src={`${API_URL}${post.imagePath}`}
          alt={`Posted by ${post.username}`}
          loading="lazy"
          sx={{ display: 'block', width: 'calc(100% - 32px)', mx: 2, borderRadius: 3, maxHeight: 520, objectFit: 'contain' }}
        />
      )}

      {post.likesCount > 0 && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', px: 2, pt: 1 }}>
          Liked by {post.likedBy.slice(-3).reverse().join(', ')}
          {post.likesCount > 3 && ` and ${post.likesCount - 3} others`}
        </Typography>
      )}

      <Divider sx={{ mt: 1 }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-around', py: 0.5 }}>
        <Tooltip describeChild title={post.likedBy.join(', ')}>
          <Button
            color={liked ? 'error' : 'inherit'}
            startIcon={liked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
            onClick={toggleLike}
            aria-pressed={liked}
          >
            {post.likesCount} {post.likesCount === 1 ? 'Like' : 'Likes'}
          </Button>
        </Tooltip>
        <Button color="inherit" startIcon={<ChatBubbleOutlineIcon />} onClick={toggleComments}>
          {post.commentsCount} {post.commentsCount === 1 ? 'Comment' : 'Comments'}
        </Button>
      </Box>

      <Collapse in={showComments && Boolean(user)} unmountOnExit>
        <CommentSection comments={post.comments} onAdd={addComment} />
      </Collapse>
    </Card>
  );
}
