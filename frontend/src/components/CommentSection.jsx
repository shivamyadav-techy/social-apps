import { useState } from 'react';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import UserAvatar from './UserAvatar.jsx';
import { timeAgo } from '../utils/format.js';

export default function CommentSection({ comments, onAdd }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    // onAdd returns false on failure, so the typed text is not lost
    if (await onAdd(text.trim())) setText('');
    setBusy(false);
  };

  return (
    <Box sx={{ px: 2, pb: 2 }}>
      <Stack spacing={1.5} sx={{ mb: 1.5 }}>
        {comments.map((c) => (
          <Box key={c.id} sx={{ display: 'flex', gap: 1 }}>
            <UserAvatar name={c.username} size={30} />
            <Box sx={{ bgcolor: 'background.default', borderRadius: 2, px: 1.5, py: 0.75, minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {c.username}{' '}
                <Typography component="span" variant="caption" color="text.secondary">· {timeAgo(c.createdAt)}</Typography>
              </Typography>
              <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{c.text}</Typography>
            </Box>
          </Box>
        ))}
      </Stack>
      <Box component="form" onSubmit={submit} sx={{ display: 'flex', gap: 1 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 500 } }}
        />
        <Button type="submit" variant="contained" disabled={!text.trim() || busy}>Send</Button>
      </Box>
    </Box>
  );
}
