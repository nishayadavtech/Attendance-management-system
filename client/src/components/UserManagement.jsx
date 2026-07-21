import React, { useState } from 'react';
import { useGetAllUsersQuery, useUpdateUserMutation } from '../app/api';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../features/authSlice';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  AdminPanelSettings as AdminIcon,
  SupervisorAccount as ManagerIcon,
  Person as EmployeeIcon,
  Edit as EditIcon,
} from '@mui/icons-material';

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

const UserManagement = () => {
  const loggedInUser = useSelector(selectCurrentUser);
  const { data: usersData, isLoading, refetch } = useGetAllUsersQuery();
  const [updateUser, { isLoading: submitLoading }] = useUpdateUserMutation();

  const [selectedUser, setSelectedUser] = useState(null);
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const isAdmin = loggedInUser?.role === 'admin';

  if (!isAdmin) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">Access Denied. You must be an Administrator to access this portal.</Alert>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const users = usersData?.users || [];

  const handleOpenEdit = (userToEdit) => {
    setSelectedUser(userToEdit);
    setRole(userToEdit.role);
    setDepartment(userToEdit.department || 'General');
    setErrorMsg('');
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedUser(null);
  };

  const handleSubmitEdit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      await updateUser({
        id: selectedUser._id,
        role,
        department,
      }).unwrap();
      refetch();
      handleCloseDialog();
    } catch (err) {
      console.error('Update user failed:', err);
      setErrorMsg(err.data?.message || 'Failed to update user parameters.');
    }
  };

  const getRoleIcon = (roleName) => {
    switch (roleName) {
      case 'admin':
        return <AdminIcon sx={{ fontSize: 16 }} />;
      case 'manager':
        return <ManagerIcon sx={{ fontSize: 16 }} />;
      default:
        return <EmployeeIcon sx={{ fontSize: 16 }} />;
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5, letterSpacing: '-0.5px' }}>
        User Administration
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Administer directory users, reassign roles, and configure department classifications.
      </Typography>

      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: 'none', border: '1px solid', borderColor: 'divider' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Role Configuration</TableCell>
              <TableCell>Registration Date</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  No directory users found.
                </TableCell>
              </TableRow>
            ) : (
              users.map((u) => (
                <TableRow key={u._id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{u.name}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Chip label={u.department || 'General'} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      icon={getRoleIcon(u.role)}
                      label={u.role.toUpperCase()}
                      size="small"
                      color={u.role === 'admin' ? 'secondary' : u.role === 'manager' ? 'primary' : 'default'}
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<EditIcon sx={{ fontSize: '14px !important' }} />}
                      onClick={() => handleOpenEdit(u)}
                      sx={{ borderRadius: '8px' }}
                    >
                      Modify
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Edit User Modal Dialog */}
      {selectedUser && (
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Modify User Parameters
          </DialogTitle>
          <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Update authorization level and business units for <strong>{selectedUser.name}</strong>.
            </Typography>

            <TextField
              select
              fullWidth
              label="Security Access Level (Role)"
              value={role}
              onChange={(e) => setRole(e.target.value)}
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
              label="Department Assignment"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              {DEPARTMENTS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>

            {errorMsg && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {errorMsg}
              </Alert>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button variant="text" color="inherit" onClick={handleCloseDialog}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmitEdit}
              disabled={submitLoading}
            >
              Apply Changes
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};

export default UserManagement;
