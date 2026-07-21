import React, { useState } from 'react';
import { useSignupMutation } from '../app/api';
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
  MenuItem,
} from '@mui/material';
import {
  Email as EmailIcon,
  Lock as LockIcon,
  Person as PersonIcon,
  Work as WorkIcon,
  AssignmentInd as RoleIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';

const ROLES = [
  { value: 'employee', label: 'Employee' },
  { value: 'manager', label: 'Manager' },
  { value: 'admin', label: 'Admin' },
];

const DEPARTMENTS = [
  { value: 'General', label: 'General' },
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Human Resources', label: 'Human Resources' },
  { value: 'Sales', label: 'Sales & Marketing' },
  { value: 'Finance', label: 'Finance' },
];

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [department, setDepartment] = useState('General');
  const [validationError, setValidationError] = useState('');
  const [signup, { isLoading, error }] = useSignupMutation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!name || !email || !password) {
      setValidationError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters.');
      return;
    }

    try {
      await signup({ name, email, password, role, department }).unwrap();
      navigate('/dashboard');
    } catch (err) {
      console.error('Failed to signup:', err);
    }
  };

  return (
    <Box
      sx={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: isLight
          ? 'radial-gradient(circle at 50% 50%, #f1f5f9 0%, #cbd5e1 100%)'
          : 'radial-gradient(circle at 50% 50%, #0d1127 0%, #030712 100%)',
        p: 3,
        overflow: 'hidden',
      }}
    >
      {/* Decorative Blur Blobs */}
      <div className="auth-bg-blob blob-1" style={{ opacity: isLight ? 0.06 : 0.15 }}></div>
      <div className="auth-bg-blob blob-2" style={{ opacity: isLight ? 0.06 : 0.15 }}></div>
      <div className="auth-bg-blob blob-3" style={{ opacity: isLight ? 0.06 : 0.15 }}></div>

      <Card
        sx={{
          maxWidth: 460,
          width: '100%',
          borderRadius: '24px',
          boxShadow: isLight
            ? '0 25px 50px -12px rgba(148, 163, 184, 0.25)'
            : '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          background: isLight ? 'rgba(255, 255, 255, 0.75)' : 'rgba(15, 23, 42, 0.45)', // Translucent glass slate
          backdropFilter: 'blur(24px)',
          border: `1px solid ${isLight ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.08)'}`,
          zIndex: 10,
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          '&:hover': {
            transform: 'translateY(-2px)',
            borderColor: isLight ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.12)',
            boxShadow: isLight
              ? '0 35px 60px rgba(148, 163, 184, 0.35)'
              : '0 35px 60px rgba(0, 0, 0, 0.6)',
          },
        }}
      >
        <CardContent sx={{ p: { xs: 4, sm: 5 } }}>
          {/* Header/Branding */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3.5 }}>
            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontWeight: 900,
                textAlign: 'center',
                letterSpacing: '-1px',
                background: isLight
                  ? 'linear-gradient(135deg, #0f172a 0%, #475569 100%)'
                  : 'linear-gradient(135deg, #ffffff 0%, #94a3b8 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Create Account
            </Typography>
            <Typography variant="body2" sx={{ mt: 1.2, color: 'text.secondary', textAlign: 'center', fontSize: '0.875rem' }}>
              Register to start tracking employee attendance
            </Typography>
          </Box>

          {/* Form */}
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              margin="normal"
              required
              fullWidth
              id="name"
              label="Full Name"
              name="name"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              InputLabelProps={{
                shrink: name ? true : undefined,
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon sx={{ color: 'text.secondary', fontSize: '18px' }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  bgcolor: isLight ? 'rgba(0, 0, 0, 0.02)' : 'rgba(15, 23, 42, 0.3)',
                  '& fieldset': { borderColor: theme.palette.divider },
                  '&:hover fieldset': { borderColor: isLight ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.15)' },
                  '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main, borderWidth: '1.5px' },
                }
              }}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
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
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  bgcolor: isLight ? 'rgba(0, 0, 0, 0.02)' : 'rgba(15, 23, 42, 0.3)',
                  '& fieldset': { borderColor: theme.palette.divider },
                  '&:hover fieldset': { borderColor: isLight ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.15)' },
                  '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main, borderWidth: '1.5px' },
                }
              }}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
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
              sx={{
                mb: 2.5,
                '& .MuiOutlinedInput-root': {
                  bgcolor: isLight ? 'rgba(0, 0, 0, 0.02)' : 'rgba(15, 23, 42, 0.3)',
                  '& fieldset': { borderColor: theme.palette.divider },
                  '&:hover fieldset': { borderColor: isLight ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.15)' },
                  '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main, borderWidth: '1.5px' },
                }
              }}
            />

            <Box sx={{ display: 'flex', gap: 2, mb: 3.5, mt: 1 }}>
              <TextField
                select
                fullWidth
                label="Role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <RoleIcon sx={{ color: 'text.secondary', fontSize: '18px' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: isLight ? 'rgba(0, 0, 0, 0.02)' : 'rgba(15, 23, 42, 0.3)',
                    '& fieldset': { borderColor: theme.palette.divider },
                    '&:hover fieldset': { borderColor: isLight ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.15)' },
                    '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main, borderWidth: '1.5px' },
                  }
                }}
              >
                {ROLES.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                fullWidth
                label="Department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <WorkIcon sx={{ color: 'text.secondary', fontSize: '18px' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: isLight ? 'rgba(0, 0, 0, 0.02)' : 'rgba(15, 23, 42, 0.3)',
                    '& fieldset': { borderColor: theme.palette.divider },
                    '&:hover fieldset': { borderColor: isLight ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.15)' },
                    '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main, borderWidth: '1.5px' },
                  }
                }}
              >
                {DEPARTMENTS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            {validationError && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: '10px', py: 0.5 }}>
                {validationError}
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: '10px', py: 0.5 }}>
                {error.data?.message || 'Registration failed. Try again.'}
              </Alert>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={isLoading}
              sx={{
                py: 1.7,
                fontSize: '0.95rem',
                fontWeight: 700,
                borderRadius: '12px',
                mb: 3.5,
                background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
                color: '#ffffff',
                boxShadow: '0 8px 24px -6px rgba(79, 70, 229, 0.5)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #4338ca 0%, #2563eb 100%)',
                  boxShadow: '0 12px 28px -6px rgba(79, 70, 229, 0.6)',
                  transform: 'translateY(-1px)',
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
                transition: 'all 0.15s ease',
              }}
            >
              {isLoading ? <CircularProgress size={20} sx={{ color: '#ffffff' }} /> : 'Sign Up'}
            </Button>

            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                Already have an account?{' '}
                <Link
                  component={RouterLink}
                  to="/login"
                  variant="subtitle2"
                  sx={{
                    fontWeight: 700,
                    textDecoration: 'none',
                    color: theme.palette.primary.main,
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  Log in
                </Link>
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Signup;
