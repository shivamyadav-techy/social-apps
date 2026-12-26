import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Container, Stack, TextField, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const { user, authenticate } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isSignup = mode === 'signup';

  useEffect(() => setError(''), [mode]);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await authenticate(mode, form);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const field = (name, label, type = 'text', autoComplete = name) => (
    <TextField
      label={label}
      type={type}
      autoComplete={autoComplete}
      required
      fullWidth
      value={form[name]}
      onChange={(e) => setForm({ ...form, [name]: e.target.value })}
    />
  );

  return (
    <Container maxWidth="xs" sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', py: 3 }}>
      <Card sx={{ width: '100%' }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h4" color="primary" sx={{ fontWeight: 800, textAlign: 'center' }}>Social</Typography>
          <Typography color="text.secondary" sx={{ textAlign: 'center', mb: 3 }}>
            {isSignup ? 'Create your account' : 'Welcome back'}
          </Typography>
          <Box component="form" onSubmit={submit}>
            <Stack spacing={2}>
              {isSignup && field('username', 'Username')}
              {field('email', 'Email', 'email')}
              {field('password', 'Password', 'password', isSignup ? 'new-password' : 'current-password')}
              {error && <Alert severity="error">{error}</Alert>}
              <Button type="submit" variant="contained" size="large" disabled={busy}>
                {busy ? 'Please wait...' : isSignup ? 'Sign up' : 'Log in'}
              </Button>
            </Stack>
          </Box>
          <Typography variant="body2" sx={{ textAlign: 'center', mt: 2 }}>
            {isSignup ? 'Already have an account? ' : 'New here? '}
            <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Log in' : 'Sign up'}</Link>
          </Typography>
          <Typography variant="body2" sx={{ textAlign: 'center', mt: 1 }}><Link to="/">View public feed</Link></Typography>
        </CardContent>
      </Card>
    </Container>
  );
}
