import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout, selectCurrentUser } from '../features/authSlice';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Chip,
  Button,
  useMediaQuery,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  CameraAlt as CameraIcon,
  AccessTime as OvertimeIcon,
  Assessment as ReportsIcon,
  People as PeopleIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  ExitToApp as LogoutIcon,
  FactCheck as AuditIcon,
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';

const DRAWER_WIDTH = 270;

const Layout = ({ children, darkMode, onToggleDarkMode }) => {
  const user = useSelector(selectCurrentUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navItems = [
    { text: 'Dashboard', path: '/dashboard', icon: <DashboardIcon />, roles: ['employee', 'manager', 'admin'] },
    { text: 'Punch Clock', path: '/attendance', icon: <CameraIcon />, roles: ['employee', 'manager', 'admin'] },
    { text: 'Verification', path: '/verify', icon: <AuditIcon />, roles: ['manager', 'admin'] },
    { text: 'Overtime', path: '/overtime', icon: <OvertimeIcon />, roles: ['employee', 'manager', 'admin'] },
    { text: 'Reports', path: '/reports', icon: <ReportsIcon />, roles: ['employee', 'manager', 'admin'] },
    { text: 'User Management', path: '/users', icon: <PeopleIcon />, roles: ['admin'] },
  ];

  const filteredNavItems = navItems.filter((item) => item.roles.includes(user?.role));

  const drawerContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: theme.palette.mode === 'light' ? '#ffffff' : '#09090b',
        borderRight: `1px solid ${theme.palette.divider}`,
      }}
    >
      {/* Branding Header */}
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <CameraIcon sx={{ color: '#fff', fontSize: '20px' }} />
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '-0.8px', fontSize: '1.15rem' }}>
          VerifyAttend
        </Typography>
      </Box>

      <Divider />

      {/* User Info Card */}
      {user && (
        <Box
          sx={{
            p: 2,
            mx: 2,
            my: 2.5,
            background: theme.palette.mode === 'light' ? 'rgba(0, 0, 0, 0.02)' : 'rgba(255, 255, 255, 0.02)',
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: '12px',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <Avatar
              sx={{
                bgcolor: theme.palette.primary.main,
                width: 38,
                height: 38,
                fontWeight: 700,
                fontSize: '0.9rem',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              }}
            >
              {user.name.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2" noWrap sx={{ fontWeight: 700, fontSize: '0.85rem', lineHeight: 1.2 }}>
                {user.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', mt: 0.2 }}>
                {user.email}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
            <Chip
              label={user.role.toUpperCase()}
              size="small"
              sx={{
                height: 18,
                fontSize: '0.575rem',
                fontWeight: 800,
                bgcolor: theme.palette.mode === 'light' ? 'rgba(79, 70, 229, 0.08)' : 'rgba(129, 140, 248, 0.08)',
                color: theme.palette.primary.main,
                border: 'none',
              }}
            />
            <Chip
              label={user.department}
              size="small"
              sx={{
                height: 18,
                fontSize: '0.575rem',
                fontWeight: 800,
                bgcolor: theme.palette.mode === 'light' ? 'rgba(14, 165, 233, 0.08)' : 'rgba(56, 189, 248, 0.08)',
                color: theme.palette.secondary.main,
                border: 'none',
              }}
            />
          </Box>
        </Box>
      )}

      {/* Navigation List */}
      <Box sx={{ flexGrow: 1, px: 2 }}>
        <List sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {filteredNavItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <ListItem key={item.text} disablePadding sx={{ position: 'relative' }}>
                {active && <div className="nav-dot" />}
                <ListItemButton
                  onClick={() => {
                    navigate(item.path);
                    if (isMobile) setMobileOpen(false);
                  }}
                  sx={{
                    borderRadius: '10px',
                    py: 1.25,
                    px: 1.8,
                    bgcolor: active ? (theme.palette.mode === 'light' ? 'rgba(79, 70, 229, 0.05)' : 'rgba(255, 255, 255, 0.03)') : 'transparent',
                    color: active ? (theme.palette.mode === 'light' ? 'primary.main' : '#ffffff') : 'text.secondary',
                    '&:hover': {
                      bgcolor: active ? (theme.palette.mode === 'light' ? 'rgba(79, 70, 229, 0.07)' : 'rgba(255, 255, 255, 0.04)') : (theme.palette.mode === 'light' ? 'rgba(0,0,0,0.02)' : 'rgba(255,255,255,0.02)'),
                      color: active ? undefined : 'text.primary',
                    },
                    transition: 'all 0.15s ease',
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: active ? (theme.palette.mode === 'light' ? 'primary.main' : '#ffffff') : 'text.secondary',
                      minWidth: 36,
                    }}
                  >
                    {React.cloneElement(item.icon, { fontSize: 'small' })}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: '0.85rem',
                      fontWeight: active ? 700 : 500,
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Divider />

      {/* Sidebar Footer Actions */}
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 1.5,
            py: 0.8,
            borderRadius: '10px',
            bgcolor: theme.palette.mode === 'light' ? '#f8fafc' : '#111115',
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem' }}>
            Theme
          </Typography>
          <IconButton onClick={onToggleDarkMode} size="small" color="inherit">
            {darkMode ? <LightModeIcon sx={{ color: '#f59e0b', fontSize: '18px' }} /> : <DarkModeIcon sx={{ fontSize: '18px' }} />}
          </IconButton>
        </Box>
        <Button
          variant="outlined"
          color="error"
          fullWidth
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          sx={{
            borderRadius: '10px',
            py: 1,
            fontWeight: 700,
            fontSize: '0.8rem',
            borderColor: theme.palette.mode === 'light' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.1)',
            bgcolor: 'transparent',
            color: '#ef4444',
            '&:hover': {
              borderColor: '#ef4444',
              bgcolor: 'rgba(239, 68, 68, 0.04)',
            },
          }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Top App Bar on Mobile */}
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          display: { md: 'none' },
        }}
      >
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', px: 2 }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 1 }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="subtitle1" noWrap component="div" sx={{ fontWeight: 800, letterSpacing: '-0.3px' }}>
            {navItems.find((item) => item.path === location.pathname)?.text || 'Attendance System'}
          </Typography>
          <IconButton onClick={onToggleDarkMode} color="inherit" size="small">
            {darkMode ? <LightModeIcon sx={{ color: '#f59e0b' }} /> : <DarkModeIcon />}
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Sidebar Drawers */}
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        {/* Mobile Temporary Drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, borderRight: 'none' },
          }}
        >
          {drawerContent}
        </Drawer>
        {/* Desktop Permanent Drawer */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH, borderRight: 'none' },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 4, md: 5 },
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: { xs: 8, md: 0 }, // Offset for top app bar on mobile
          maxWidth: '1500px',
          mx: 'auto',
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default Layout;
