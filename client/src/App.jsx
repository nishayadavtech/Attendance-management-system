import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from './features/authSlice';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { getTheme } from './theme/theme';

// Import components
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import PunchClock from './components/PunchClock';
import OvertimeList from './components/OvertimeList';
import Reports from './components/Reports';
import UserManagement from './components/UserManagement';
import VerificationPanel from './components/VerificationPanel';
import Layout from './components/Layout';

const ProtectedRoute = ({ children, darkMode, onToggleDarkMode, requiredRoles }) => {
  const user = useSelector(selectCurrentUser);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRoles && !requiredRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Layout darkMode={darkMode} onToggleDarkMode={onToggleDarkMode}>
      {children}
    </Layout>
  );
};

const PublicRoute = ({ children }) => {
  const user = useSelector(selectCurrentUser);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const App = () => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  const handleToggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const activeTheme = getTheme(darkMode ? 'dark' : 'light');

  return (
    <ThemeProvider theme={activeTheme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Public Authentication Routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicRoute>
                <Signup />
              </PublicRoute>
            }
          />

          {/* Protected Main Pages */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute darkMode={darkMode} onToggleDarkMode={handleToggleDarkMode} requiredRoles={['employee', 'manager', 'admin']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/attendance"
            element={
              <ProtectedRoute darkMode={darkMode} onToggleDarkMode={handleToggleDarkMode} requiredRoles={['employee', 'manager', 'admin']}>
                <PunchClock />
              </ProtectedRoute>
            }
          />
          <Route
            path="/overtime"
            element={
              <ProtectedRoute darkMode={darkMode} onToggleDarkMode={handleToggleDarkMode} requiredRoles={['employee', 'manager', 'admin']}>
                <OvertimeList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute darkMode={darkMode} onToggleDarkMode={handleToggleDarkMode} requiredRoles={['employee', 'manager', 'admin']}>
                <Reports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute darkMode={darkMode} onToggleDarkMode={handleToggleDarkMode} requiredRoles={['admin']}>
                <UserManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/verify"
            element={
              <ProtectedRoute darkMode={darkMode} onToggleDarkMode={handleToggleDarkMode} requiredRoles={['manager', 'admin']}>
                <VerificationPanel />
              </ProtectedRoute>
            }
          />

          {/* Fallback Redirect */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
};

export default App;
