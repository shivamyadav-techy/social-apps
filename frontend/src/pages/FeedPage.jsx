import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, CircularProgress, Container, Snackbar, Stack, Typography } from '@mui/material';
import Header from '../components/Header.jsx';
import CreatePost from '../components/CreatePost.jsx';
import PostCard from '../components/PostCard.jsx';
import { useFeed } from './useFeed.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function FeedPage() {
  const { user } = useAuth();
  const [toast, setToast] = useState('');
  const { posts, hasMore, loading, error, loadMore, reload, updatePost, addPost } = useFeed();

  const handleCreated = (post) => {
    addPost(post);
    setToast('Posted!');
  };

  return (
    <>
      <Header />
      <Container maxWidth="sm" sx={{ py: 2, px: { xs: 1.5, sm: 3 } }}>
        <Stack spacing={2}>
          {user ? (
            <CreatePost onCreated={handleCreated} />
          ) : (
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography sx={{ mb: 1 }}>Log in to post, like and comment.</Typography>
                <Button component={Link} to="/signup" variant="contained">Create account</Button>
              </CardContent>
            </Card>
          )}

          {posts.map((post) => (
            <PostCard key={post.id} post={post} onChange={updatePost} onError={setToast} />
          ))}

          {error && (
            <Alert severity="error" action={<Button color="inherit" onClick={posts.length ? loadMore : reload}>Retry</Button>}>
              {error}
            </Alert>
          )}
          {loading && <Box sx={{ textAlign: 'center' }}><CircularProgress /></Box>}
          {!loading && !error && posts.length === 0 && (
            <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>No posts yet. Be the first one!</Typography>
          )}
          {!loading && !error && hasMore && (
            <Button variant="outlined" onClick={loadMore}>Load more</Button>
          )}
        </Stack>
      </Container>

      <Snackbar open={Boolean(toast)} message={toast} autoHideDuration={3000} onClose={() => setToast('')} />
    </>
  );
}
