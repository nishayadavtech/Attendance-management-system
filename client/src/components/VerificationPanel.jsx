import React, { useState } from 'react';
import { useGetAttendanceQuery, useVerifyAttendanceMutation } from '../app/api';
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
  Avatar,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
} from '@mui/material';
import {
  CheckCircle as ValidIcon,
  Cancel as InvalidIcon,
  Visibility as ViewIcon,
  MyLocation as LocationIcon,
  Person as PersonIcon,
  CalendarToday as DateIcon,
} from '@mui/icons-material';

const VerificationPanel = () => {
  const user = useSelector(selectCurrentUser);
  const { data: attendanceData, isLoading, refetch } = useGetAttendanceQuery();
  const [verifyAttendance, { isLoading: submitLoading }] = useVerifyAttendanceMutation();

  const [selectedRecord, setSelectedRecord] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [actionError, setActionError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  const isAuthorized = ['manager', 'admin'].includes(user?.role);

  if (!isAuthorized) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">You do not have authorization to view this panel.</Alert>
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

  const records = attendanceData?.records || [];
  // Show completed records that are pending validation first
  const pendingRecords = records.filter(
    (r) => r.punchOutTime && r.verificationStatus === 'pending'
  );
  const verifiedRecords = records.filter(
    (r) => r.verificationStatus !== 'pending'
  );

  const handleOpenDialog = (record) => {
    setSelectedRecord(record);
    setRemarks(record.remarks || '');
    setActionError('');
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedRecord(null);
  };

  const handleVerify = async (status) => {
    if (!selectedRecord) return;
    setActionError('');
    try {
      await verifyAttendance({
        id: selectedRecord._id,
        status,
        remarks,
      }).unwrap();
      refetch();
      handleCloseDialog();
    } catch (err) {
      console.error('Verification failed:', err);
      setActionError(err.data?.message || 'Failed to submit verification status.');
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5, letterSpacing: '-0.5px' }}>
        Attendance Audit & Verification
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Review employee selfies and geolocation coordinate history to certify attendance logs.
      </Typography>

      {/* Grid of Pending Validation Queue */}
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
        Pending Verification Queue ({pendingRecords.length})
      </Typography>

      {pendingRecords.length === 0 ? (
        <Alert severity="success" sx={{ mb: 4, borderRadius: 2 }}>
          Excellent! All clocked sessions have been audited and verified.
        </Alert>
      ) : (
        <Grid container spacing={3} sx={{ mb: 5 }}>
          {pendingRecords.map((record) => (
            <Grid item xs={12} sm={6} md={4} key={record._id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'primary.light' }}>
                      {record.user?.name.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600 }}>
                        {record.user?.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Dept: {record.user?.department}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ bgcolor: 'background.default', p: 1.5, borderRadius: '8px', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <DateIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(record.punchInTime).toLocaleDateString(undefined, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      Logged Hours: {record.workingHours} hrs
                    </Typography>
                  </Box>

                  {record.selfie && (
                    <Box
                      component="img"
                      src={record.selfie}
                      alt="selfie review"
                      sx={{
                        width: '100%',
                        height: 140,
                        borderRadius: '8px',
                        objectFit: 'cover',
                        mb: 1.5,
                        border: '1px solid',
                        borderColor: 'divider',
                      }}
                    />
                  )}
                </CardContent>

                <Box sx={{ p: 2, pt: 0 }}>
                  <Button
                    variant="contained"
                    fullWidth
                    startIcon={<ViewIcon />}
                    onClick={() => handleOpenDialog(record)}
                    sx={{ borderRadius: '8px' }}
                  >
                    Audit Details
                  </Button>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* History of Verified Logs */}
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
        Audited History Log ({verifiedRecords.length})
      </Typography>

      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: 'none', border: '1px solid', borderColor: 'divider' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Employee</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Shift Hours</TableCell>
              <TableCell>GPS Location</TableCell>
              <TableCell>Audit Status</TableCell>
              <TableCell>Remarks</TableCell>
              <TableCell align="right">Re-evaluate</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {verifiedRecords.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  No audited records found.
                </TableCell>
              </TableRow>
            ) : (
              verifiedRecords.slice(0, 10).map((record) => (
                <TableRow key={record._id} hover>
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
                  <TableCell>{new Date(record.punchInTime).toLocaleDateString()}</TableCell>
                  <TableCell>{record.workingHours} hrs</TableCell>
                  <TableCell>
                    {record.location?.latitude ? (
                      <Chip
                        icon={<LocationIcon sx={{ fontSize: '14px !important' }} />}
                        label={`${record.location.latitude.toFixed(4)}, ${record.location.longitude.toFixed(4)}`}
                        size="small"
                        variant="outlined"
                      />
                    ) : (
                      'N/A'
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      icon={record.verificationStatus === 'valid' ? <ValidIcon sx={{ fontSize: '14px !important' }} /> : <InvalidIcon sx={{ fontSize: '14px !important' }} />}
                      label={record.verificationStatus.toUpperCase()}
                      size="small"
                      color={record.verificationStatus === 'valid' ? 'success' : 'error'}
                    />
                  </TableCell>
                  <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {record.remarks || <Typography variant="caption" color="text.disabled">No remarks</Typography>}
                  </TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => handleOpenDialog(record)}>
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Audit Detail Modal Dialog */}
      {selectedRecord && (
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Audit Employee Log: {selectedRecord.user?.name}
          </DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={3}>
              {/* Selfie Image Panel */}
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                  Live Selfie Verification
                </Typography>
                {selectedRecord.selfie ? (
                  <Box
                    component="img"
                    src={selectedRecord.selfie}
                    alt="Selfie audit"
                    sx={{
                      width: '100%',
                      height: 200,
                      borderRadius: '8px',
                      objectFit: 'cover',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      width: '100%',
                      height: 200,
                      borderRadius: '8px',
                      bgcolor: 'action.disabledBackground',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <PersonIcon sx={{ fontSize: 50, color: 'text.secondary' }} />
                  </Box>
                )}
              </Grid>

              {/* Stats & Geolocation Info */}
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                  GPS Location & Shift Info
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">PUNCH IN TIME</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {new Date(selectedRecord.punchInTime).toLocaleString()}
                    </Typography>
                  </Box>
                  {selectedRecord.punchOutTime && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">PUNCH OUT TIME</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {new Date(selectedRecord.punchOutTime).toLocaleString()}
                      </Typography>
                    </Box>
                  )}
                  <Box>
                    <Typography variant="caption" color="text.secondary">WORKING HOURS</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {selectedRecord.workingHours} hours ({selectedRecord.workingHours >= 8 ? 'Completed Shift' : 'Incomplete Shift'})
                    </Typography>
                  </Box>
                  <Box sx={{ bgcolor: 'action.hover', p: 1, borderRadius: '6px' }}>
                    <Typography variant="caption" color="text.secondary" display="block">GPS COORDINATES</Typography>
                    {selectedRecord.location?.latitude ? (
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.8rem' }}>
                        Lat: {selectedRecord.location.latitude.toFixed(6)} <br />
                        Lng: {selectedRecord.location.longitude.toFixed(6)}
                      </Typography>
                    ) : (
                      <Typography variant="body2" color="text.secondary">N/A</Typography>
                    )}
                  </Box>
                </Box>
              </Grid>

              {/* Audit Comments/Remarks Input */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Verification Remarks / Audit Notes"
                  placeholder="Enter reason for mark-valid or fake selfie flag..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                />
              </Grid>
            </Grid>

            {actionError && (
              <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                {actionError}
              </Alert>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2.5, gap: 1 }}>
            <Button variant="text" color="inherit" onClick={handleCloseDialog}>
              Close
            </Button>
            <Button
              variant="contained"
              color="error"
              startIcon={<InvalidIcon />}
              onClick={() => handleVerify('invalid')}
              disabled={submitLoading}
            >
              Flag Invalid
            </Button>
            <Button
              variant="contained"
              color="success"
              startIcon={<ValidIcon />}
              onClick={() => handleVerify('valid')}
              disabled={submitLoading}
            >
              Verify Valid
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};

export default VerificationPanel;
