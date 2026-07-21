import React, { useState } from 'react';
import { useLoginMutation } from '../app/api';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  InputAdornment,
  Alert,
  Link,
  CircularProgress,
} from '@mui/material';
import {
  Email as EmailIcon,
  Lock as LockIcon,
  CameraAlt as CameraIcon,
} from '@mui/icons-material';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');
  const [login, { isLoading, error }] = useLoginMutation();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!email || !password) {
      setValidationError('Please fill in all fields.');
      return;
    }

    try {
      await login({ email, password }).unwrap();
      navigate('/dashboard');
    } catch (err) {
      console.error('Failed to login:', err);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#030303', // Minimal black background
        p: 3,
      }}
    >
      <Card
        sx={{
          maxWidth: 400,
          width: '100%',
          borderRadius: '16px',
          bgcolor: '#09090b',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          boxShadow: '0 30px 60px rgba(0, 0, 0, 0.4)',
          transition: 'none',
          '&:hover': {
            transform: 'none',
            boxShadow: '0 30px 60px rgba(0, 0, 0, 0.4)',
          },
        }}
      >
        <CardContent sx={{ p: { xs: 4, sm: 5 } }}>
          {/* Header/Branding */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '12px',
                background: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2.5,
              }}
            >
              <CameraIcon sx={{ color: '#000000', fontSize: '24px' }} />
            </Box>
            <Typography
              variant="h5"
              component="h1"
              sx={{
                fontWeight: 800,
                textAlign: 'center',
                letterSpacing: '-0.8px',
                color: '#ffffff',
              }}
            >
              Sign In
            </Typography>
            <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary', textAlign: 'center', fontSize: '0.85rem' }}>
              Access the Attendance Management Portal
            </Typography>
          </Box>

          {/* Form */}
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              InputLabelProps={{
                shrink: email ? true : undefined,
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon sx={{ color: 'text.secondary', fontSize: '18px' }} />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputLabelProps={{
                shrink: password ? true : undefined,
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{ color: 'text.secondary', fontSize: '18px' }} />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 3 }}
            />

            {validationError && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: '8px', py: 0.5 }}>
                {validationError}
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: '8px', py: 0.5 }}>
                {error.data?.message || 'Login failed. Please verify credentials.'}
              </Alert>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={isLoading}
              sx={{
                py: 1.5,
                fontSize: '0.9rem',
                fontWeight: 700,
                borderRadius: '10px',
                mb: 3,
              }}
            >
              {isLoading ? <CircularProgress size={20} sx={{ color: '#000' }} /> : 'Log In'}
            </Button>

            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                Don't have an account?{' '}
                <Link
                  component={RouterLink}
                  to="/signup"
                  variant="subtitle2"
                  sx={{
                    fontWeight: 700,
                    textDecoration: 'none',
                    color: 'primary.main',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  Register here
                </Link>
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Login;
