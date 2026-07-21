import React, { useState } from 'react';
import { useGetReportsQuery, useGetAllUsersQuery } from '../app/api';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../features/authSlice';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  IconButton,
  Dialog,
  Avatar,
  Divider,
} from '@mui/material';
import {
  GetApp as ExportIcon,
  FilterList as FilterIcon,
  MyLocation as LocationIcon,
  Image as ImageIcon,
  Close as CloseIcon,
  CheckCircle as ValidIcon,
  Cancel as InvalidIcon,
  HourglassEmpty as PendingIcon,
} from '@mui/icons-material';

const Reports = () => {
  const user = useSelector(selectCurrentUser);
  const isEmployee = user?.role === 'employee';

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [lightboxImage, setLightboxImage] = useState(null);

  // Fetch users for filtering (only if Manager/Admin)
  const { data: usersData } = useGetAllUsersQuery(undefined, {
    skip: isEmployee,
  });
  const users = usersData?.users || [];

  // Query reports with active filters
  const { data: reportsData, isLoading, refetch } = useGetReportsQuery({
    startDate,
    endDate,
    userId: selectedUser,
  });
  const reports = reportsData?.reports || [];

  const handleClearFilters = () => {
    setStartDate('');
    setEndDate('');
    setSelectedUser('');
  };

  // Convert report data to CSV and trigger browser download
  const handleExportCSV = () => {
    if (reports.length === 0) return;

    // Headers
    const headers = [
      'Employee Name',
      'Email',
      'Department',
      'Role',
      'Punch In Date',
      'Punch In Time',
      'Punch Out Time',
      'Working Hours',
      'Shift Status',
      'Verification Status',
      'Geofence Status',
      'Latitude',
      'Longitude',
      'Manager Remarks',
    ];

    // Rows
    const rows = reports.map((record) => {
      const pinDate = new Date(record.punchInTime);
      const punchInDate = pinDate.toLocaleDateString();
      const punchInTime = pinDate.toLocaleTimeString();
      const punchOutTime = record.punchOutTime
        ? new Date(record.punchOutTime).toLocaleTimeString()
        : 'N/A';

      return [
        record.user?.name || 'N/A',
        record.user?.email || 'N/A',
        record.user?.department || 'N/A',
        record.user?.role || 'N/A',
        punchInDate,
        punchInTime,
        punchOutTime,
        record.workingHours || 0,
        record.workingHours >= 8 ? 'Completed' : 'Incomplete',
        record.verificationStatus,
        record.geofenceStatus,
        record.location?.latitude || 'N/A',
        record.location?.longitude || 'N/A',
        record.remarks || '',
      ];
    });

    // Construct CSV String
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${val}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Attendance_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5, letterSpacing: '-0.5px' }}>
            Daily Reports Portal
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {isEmployee
              ? 'View and export your chronological attendance registry.'
              : 'Review and generate comprehensive compliance reports.'}
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="secondary"
          startIcon={<ExportIcon />}
          onClick={handleExportCSV}
          disabled={reports.length === 0}
          sx={{ borderRadius: '10px', py: 1.25 }}
        >
          Export CSV
        </Button>
      </Box>

      {/* Interactive Filters Panel */}
      <Card sx={{ mb: 4 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <FilterIcon color="primary" />
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              Report Filters & Parameters
            </Typography>
          </Box>
          <Grid container spacing={2} alignItems="flex-end">
            <Grid item xs={12} sm={3}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 0.8, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.7rem' }}>
                Start Date
              </Typography>
              <TextField
                fullWidth
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    height: 48,
                    borderRadius: '10px',
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 0.8, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.7rem' }}>
                End Date
              </Typography>
              <TextField
                fullWidth
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    height: 48,
                    borderRadius: '10px',
                  }
                }}
              />
            </Grid>
            {!isEmployee && (
              <Grid item xs={12} sm={4}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', display: 'block', mb: 0.8, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.7rem' }}>
                  Filter by Employee
                </Typography>
                <TextField
                  select
                  fullWidth
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      height: 48,
                      borderRadius: '10px',
                    }
                  }}
                >
                  <MenuItem value="">
                    <em>All Employees</em>
                  </MenuItem>
                  {users.map((u) => (
                    <MenuItem key={u._id} value={u._id}>
                      {u.name} ({u.department})
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            )}
            <Grid item xs={12} sm={isEmployee ? 6 : 2}>
              <Button
                variant="outlined"
                color="inherit"
                fullWidth
                onClick={handleClearFilters}
                sx={{ height: 48, borderRadius: '10px', fontWeight: 700 }}
              >
                Clear
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Reports Table Grid */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: 'none', border: '1px solid', borderColor: 'divider' }}>
          <Table>
            <TableHead>
              <TableRow>
                {!isEmployee && <TableCell>Employee</TableCell>}
                <TableCell>Date</TableCell>
                <TableCell>Punch In</TableCell>
                <TableCell>Punch Out</TableCell>
                <TableCell>Shift Hours</TableCell>
                <TableCell>Hours Status</TableCell>
                <TableCell>Verification</TableCell>
                <TableCell>Geofence</TableCell>
                <TableCell>GPS Coords</TableCell>
                <TableCell align="center">Selfie</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reports.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isEmployee ? 9 : 10} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No reports match specified filter parameters.
                  </TableCell>
                </TableRow>
              ) : (
                reports.map((record) => {
                  const pinDate = new Date(record.punchInTime);
                  const punchInDate = pinDate.toLocaleDateString();
                  const punchInTime = pinDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  const punchOutTime = record.punchOutTime
                    ? new Date(record.punchOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : '--:--';

                  return (
                    <TableRow key={record._id} hover>
                      {!isEmployee && (
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ width: 32, height: 32, fontSize: '0.85rem' }}>
                              {record.user?.name.charAt(0).toUpperCase()}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                {record.user?.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {record.user?.department}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                      )}
                      <TableCell sx={{ fontWeight: 500 }}>{punchInDate}</TableCell>
                      <TableCell>{punchInTime}</TableCell>
                      <TableCell>{punchOutTime}</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{record.workingHours || 0} hrs</TableCell>
                      <TableCell>
                        <Chip
                          label={record.workingHours >= 8 ? 'Completed' : 'Incomplete'}
                          size="small"
                          color={record.workingHours >= 8 ? 'success' : 'warning'}
                          variant="outlined"
                          sx={{ height: 24, fontSize: '0.75rem', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={record.verificationStatus === 'valid' ? <ValidIcon sx={{ fontSize: '14px !important' }} /> : record.verificationStatus === 'invalid' ? <InvalidIcon sx={{ fontSize: '14px !important' }} /> : <PendingIcon sx={{ fontSize: '14px !important' }} />}
                          label={record.verificationStatus.toUpperCase()}
                          size="small"
                          color={record.verificationStatus === 'valid' ? 'success' : record.verificationStatus === 'invalid' ? 'error' : 'default'}
                          sx={{ height: 24, fontSize: '0.75rem', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={record.geofenceStatus.toUpperCase()}
                          size="small"
                          color={record.geofenceStatus === 'inside' ? 'success' : record.geofenceStatus === 'outside' ? 'error' : 'default'}
                          variant="outlined"
                          sx={{ height: 24, fontSize: '0.75rem', fontWeight: 500 }}
                        />
                      </TableCell>
                      <TableCell>
                        {record.location?.latitude ? (
                          <Chip
                            icon={<LocationIcon sx={{ fontSize: '14px !important' }} />}
                            label={`${record.location.latitude.toFixed(4)}, ${record.location.longitude.toFixed(4)}`}
                            size="small"
                            variant="outlined"
                            sx={{ height: 24, fontSize: '0.75rem' }}
                          />
                        ) : (
                          'N/A'
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {record.selfie ? (
                          <IconButton
                            onClick={() => setLightboxImage(record.selfie)}
                            color="primary"
                            size="small"
                          >
                            <ImageIcon />
                          </IconButton>
                        ) : (
                          <Typography variant="caption" color="text.disabled">No Image</Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Lightbox Selfie Popup Dialog */}
      <Dialog open={!!lightboxImage} onClose={() => setLightboxImage(null)} maxWidth="sm">
        <Box sx={{ position: 'relative', p: 1, bgcolor: 'black', display: 'flex', flexDirection: 'column' }}>
          <IconButton
            onClick={() => setLightboxImage(null)}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              color: 'white',
              bgcolor: 'rgba(0,0,0,0.5)',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' },
              zIndex: 1,
            }}
          >
            <CloseIcon />
          </IconButton>
          <Box
            component="img"
            src={lightboxImage}
            alt="audit selfie lightbox"
            sx={{ width: '100%', height: 'auto', borderRadius: '4px', objectFit: 'contain', maxHeight: '80vh' }}
          />
        </Box>
      </Dialog>
    </Box>
  );
};

export default Reports;
