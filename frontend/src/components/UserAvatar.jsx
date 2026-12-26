import { Avatar } from '@mui/material';
import { avatarColor } from '../utils/format.js';

export default function UserAvatar({ name, size = 40 }) {
  return (
    <Avatar sx={{ bgcolor: avatarColor(name), width: size, height: size, fontSize: size * 0.45 }}>
      {name[0].toUpperCase()}
    </Avatar>
  );
}
