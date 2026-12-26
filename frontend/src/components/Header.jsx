import { Link } from 'react-router-dom';
import { AppBar, Box, Button, Container, IconButton, Toolbar, Tooltip, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import UserAvatar from './UserAvatar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.default' }}>
      <Container maxWidth="sm" disableGutters>
        <Toolbar>
          <Typography variant="h5" sx={{ fontWeight: 800, flexGrow: 1 }}>
            Social
          </Typography>
          {user ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>@{user.username}</Typography>
              <UserAvatar name={user.username} size={34} />
              <Tooltip title="Log out">
                <IconButton onClick={logout} aria-label="Log out"><LogoutIcon /></IconButton>
              </Tooltip>
            </Box>
          ) : (
            <Button component={Link} to="/login" variant="contained">Log in</Button>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
