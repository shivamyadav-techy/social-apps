import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Card, CardContent, IconButton, TextField, Typography } from '@mui/material';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import SendIcon from '@mui/icons-material/Send';
import CloseIcon from '@mui/icons-material/Close';
import { api } from '../api/client.js';
import { compressImage } from '../utils/compressImage.js';

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  // Create a temporary preview URL and free it when the image changes
  useEffect(() => {
    if (!image) return setPreview('');
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const pickImage = async (event) => {
    const file = event.target.files[0];
    event.target.value = ''; // allows picking the same file again
    if (!file) return;
    setError('');
    try {
      const small = await compressImage(file);
      if (small.size > 2 * 1024 * 1024) throw new Error('Image must be smaller than 2 MB');
      setImage(small);
    } catch (err) {
      setError(err.message || 'Could not read this image');
    }
  };

  const submit = async () => {
    setBusy(true);
    setError('');
    const form = new FormData();
    form.append('text', text);
    if (image) form.append('image', image);

    try {
      onCreated(await api('/posts', { method: 'POST', body: form }));
      setText('');
      setImage(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Create Post</Typography>
        <TextField
          fullWidth
          multiline
          minRows={2}
          variant="standard"
          aria-label="Post text"
          placeholder="What's on your mind?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 2000 } }}
        />

        {preview && (
          <Box sx={{ position: 'relative', mt: 1 }}>
            <Box component="img" src={preview} alt="Selected" sx={{ width: '100%', borderRadius: 2 }} />
            <IconButton
              aria-label="Remove image"
              onClick={() => setImage(null)}
              sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(0,0,0,.6)', color: '#fff', '&:hover': { bgcolor: '#000' } }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        )}

        {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.5 }}>
          <input ref={fileRef} type="file" hidden accept="image/jpeg,image/png,image/webp,image/gif" onChange={pickImage} />
          <IconButton color="primary" aria-label="Add photo" onClick={() => fileRef.current.click()}>
            <PhotoCameraOutlinedIcon />
          </IconButton>
          <Button variant="outlined" color="inherit" sx={{ px: 3, py: 1 }} startIcon={<SendIcon />} disabled={busy || (!text.trim() && !image)} onClick={submit}>
            {busy ? 'Posting...' : 'Post'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
