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
        bgcolor: theme.palette.mode === 'light' ? '#ffffff' : '#0d131f',
        borderRight: `1px solid ${theme.palette.divider}`,
      }}
    >
      {/* Branding Header */}
      <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 1.8 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366f1 0%, #0ea5e9 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 20px -6px rgba(99, 102, 241, 0.4)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <CameraIcon sx={{ color: '#fff', fontSize: '22px' }} />
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '-0.8px', fontSize: '1.2rem' }}>
          VerifyAttend
        </Typography>
      </Box>

      <Divider sx={{ opacity: 0.5 }} />

      {/* User Info Card */}
      {user && (
        <Box
          sx={{
            p: 2,
            mx: 2,
            my: 2.5,
            background: theme.palette.mode === 'light' ? 'rgba(99, 102, 241, 0.04)' : 'rgba(255, 255, 255, 0.02)',
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: '16px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5, position: 'relative', zIndex: 1 }}>
            <Avatar
              sx={{
                bgcolor: theme.palette.primary.main,
                width: 44,
                height: 44,
                fontWeight: 700,
                fontSize: '1rem',
                border: `2px solid ${theme.palette.background.paper}`,
                boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
              }}
            >
              {user.name.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2" noWrap sx={{ fontWeight: 750, fontSize: '0.9rem', lineHeight: 1.2 }}>
                {user.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', mt: 0.3 }}>
                {user.email}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', position: 'relative', zIndex: 1 }}>
            <Chip
              label={user.role.toUpperCase()}
              size="small"
              sx={{
                height: 20,
                fontSize: '0.625rem',
                fontWeight: 800,
                bgcolor: theme.palette.mode === 'light' ? 'rgba(99, 102, 241, 0.08)' : 'rgba(129, 140, 248, 0.08)',
                color: theme.palette.primary.main,
                border: 'none',
              }}
            />
            <Chip
              label={user.department}
              size="small"
              sx={{
                height: 20,
                fontSize: '0.625rem',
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
        <List sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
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
                    borderRadius: '12px',
                    py: 1.5,
                    px: 2,
                    bgcolor: active ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                    color: active ? theme.palette.primary.main : 'text.primary',
                    '&:hover': {
                      bgcolor: active ? 'rgba(99, 102, 241, 0.12)' : (theme.palette.mode === 'light' ? '#f1f5f9' : '#1e293b'),
                      transform: 'translateX(2px)',
                    },
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: active ? theme.palette.primary.main : 'text.secondary',
                      minWidth: 38,
                    }}
                  >
                    {React.cloneElement(item.icon, { fontSize: 'medium' })}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                      fontWeight: active ? 700 : 500,
                      letterSpacing: active ? '0px' : '-0.1px',
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Divider sx={{ opacity: 0.5 }} />

      {/* Sidebar Footer Actions */}
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 1.5,
            py: 1,
            borderRadius: '12px',
            bgcolor: theme.palette.mode === 'light' ? '#f8fafc' : '#111827',
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.8rem' }}>
            Theme
          </Typography>
          <IconButton onClick={onToggleDarkMode} size="small" color="inherit">
            {darkMode ? <LightModeIcon sx={{ color: '#f59e0b', fontSize: '20px' }} /> : <DarkModeIcon sx={{ fontSize: '20px' }} />}
          </IconButton>
        </Box>
        <Button
          variant="outlined"
          color="error"
          fullWidth
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          sx={{
            borderRadius: '12px',
            py: 1.2,
            fontWeight: 700,
            borderColor: 'rgba(239, 68, 68, 0.15)',
            bgcolor: 'rgba(239, 68, 68, 0.02)',
            '&:hover': {
              borderColor: '#ef4444',
              bgcolor: 'rgba(239, 68, 68, 0.05)',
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
          p: { xs: 2.5, sm: 4, md: 5 },
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: { xs: 8, md: 0 }, // Offset for top app bar on mobile
          maxWidth: '1600px',
          mx: 'auto',
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default Layout;
