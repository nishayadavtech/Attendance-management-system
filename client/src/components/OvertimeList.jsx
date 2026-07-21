import React, { useState } from 'react';
import {
  useGetAttendanceQuery,
  useGetOvertimeRequestsQuery,
  useRequestOvertimeMutation,
  useUpdateOvertimeStatusMutation,
} from '../app/api';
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
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  AccessTime as OvertimeIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  AddCircle as AddIcon,
} from '@mui/icons-material';

const OvertimeList = () => {
  const user = useSelector(selectCurrentUser);
  const { data: attendanceData, isLoading: attLoading } = useGetAttendanceQuery();
  const { data: otData, isLoading: otLoading, refetch } = useGetOvertimeRequestsQuery();

  const [requestOvertime, { isLoading: submitLoading }] = useRequestOvertimeMutation();
  const [updateOvertimeStatus, { isLoading: actionLoading }] = useUpdateOvertimeStatusMutation();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [attendanceId, setAttendanceId] = useState('');
  const [reason, setReason] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const isEmployee = user?.role === 'employee';

  if (attLoading || otLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  const records = attendanceData?.records || [];
  const requests = otData?.requests || [];

  // Filter records available for overtime requests (completed shifts with no prior OT requested)
  const eligibleRecords = records.filter(
    (r) => r.punchOutTime && !r.overtimeRequested
  );

  const handleOpenDialog = () => {
    setErrorMsg('');
    setAttendanceId('');
    setReason('');
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!attendanceId) {
      setErrorMsg('Please select an attendance session.');
      return;
    }
    if (!reason.trim()) {
      setErrorMsg('Please state a reason for the overtime request.');
      return;
    }

    try {
      await requestOvertime({ attendanceId, reason }).unwrap();
      refetch();
      handleCloseDialog();
    } catch (err) {
      console.error('OT request failed:', err);
      setErrorMsg(err.data?.message || 'Failed to submit overtime request.');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateOvertimeStatus({ id, status }).unwrap();
      refetch();
    } catch (err) {
      console.error('OT status update failed:', err);
    }
  };

  const pendingRequests = requests.filter((r) => r.status === 'pending');
  const historicalRequests = requests.filter((r) => r.status !== 'pending');

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5, letterSpacing: '-0.5px' }}>
            Overtime (OT) Workflow
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {isEmployee
              ? 'Submit overtime logs and track your approval status.'
              : 'Review and audit pending team overtime requests.'}
          </Typography>
        </Box>
        {isEmployee && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenDialog}
            sx={{ borderRadius: '10px', py: 1.25 }}
          >
            Request Overtime
          </Button>
        )}
      </Box>

      {/* Grid displays based on roles */}
      {!isEmployee && (
        <Box sx={{ mb: 5 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
            Pending Approvals Queue ({pendingRequests.length})
          </Typography>

          {pendingRequests.length === 0 ? (
            <Alert severity="success" sx={{ borderRadius: 2 }}>
              No pending overtime requests for review.
            </Alert>
          ) : (
            <Grid container spacing={3}>
              {pendingRequests.map((req) => (
                <Grid item xs={12} md={6} lg={4} key={req._id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                            {req.user?.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Dept: {req.user?.department}
                          </Typography>
                        </Box>
                        <Chip
                          icon={<OvertimeIcon sx={{ fontSize: '14px !important' }} />}
                          label={`${req.attendance?.workingHours || 0} hrs`}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      </Box>
                      <Divider sx={{ my: 1.5 }} />
                      <Typography variant="caption" color="text.secondary" display="block">
                        SHIFT DATE
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500, mb: 2 }}>
                        {req.attendance?.punchInTime
                          ? new Date(req.attendance.punchInTime).toLocaleDateString(undefined, {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : 'N/A'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        REASON FOR OVERTIME
                      </Typography>
                      <Typography variant="body2" sx={{ bgcolor: 'action.hover', p: 1.5, borderRadius: '8px', fontStyle: 'italic' }}>
                        "{req.reason}"
                      </Typography>
                    </CardContent>
                    <Box sx={{ p: 2, pt: 0, display: 'flex', gap: 1.5 }}>
                      <Button
                        variant="outlined"
                        color="error"
                        fullWidth
                        startIcon={<RejectIcon />}
                        onClick={() => handleStatusChange(req._id, 'rejected')}
                        disabled={actionLoading}
                      >
                        Reject
                      </Button>
                      <Button
                        variant="contained"
                        color="success"
                        fullWidth
                        startIcon={<ApproveIcon />}
                        onClick={() => handleStatusChange(req._id, 'approved')}
                        disabled={actionLoading}
                      >
                        Approve
                      </Button>
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* Historical List */}
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
        Overtime Requests History ({requests.length})
      </Typography>

      <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: 'none', border: '1px solid', borderColor: 'divider' }}>
        <Table>
          <TableHead>
            <TableRow>
              {!isEmployee && <TableCell>Employee</TableCell>}
              <TableCell>Shift Date</TableCell>
              <TableCell>Shift Hours</TableCell>
              <TableCell>Reason</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Requested Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {requests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={isEmployee ? 5 : 6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  No overtime requests found.
                </TableCell>
              </TableRow>
            ) : (
              (isEmployee ? requests : historicalRequests).map((req) => (
                <TableRow key={req._id} hover>
                  {!isEmployee && (
                    <TableCell sx={{ fontWeight: 600 }}>
                      {req.user?.name}
                      <Typography variant="caption" color="text.secondary" display="block">
                        {req.user?.department}
                      </Typography>
                    </TableCell>
                  )}
                  <TableCell>
                    {req.attendance?.punchInTime
                      ? new Date(req.attendance.punchInTime).toLocaleDateString()
                      : 'N/A'}
                  </TableCell>
                  <TableCell>{req.attendance?.workingHours || 0} hrs</TableCell>
                  <TableCell sx={{ maxWidth: 300 }}>{req.reason}</TableCell>
                  <TableCell>
                    <Chip
                      icon={req.status === 'approved' ? <ApproveIcon sx={{ fontSize: '14px !important' }} /> : req.status === 'rejected' ? <RejectIcon sx={{ fontSize: '14px !important' }} /> : <OvertimeIcon sx={{ fontSize: '14px !important' }} />}
                      label={req.status.toUpperCase()}
                      size="small"
                      color={req.status === 'approved' ? 'success' : req.status === 'rejected' ? 'error' : 'warning'}
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell>{new Date(req.createdAt).toLocaleDateString()}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Submit Request Dialog Modal */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Request Overtime Approval</DialogTitle>
        <DialogContent dividers>
          <Box component="form" noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              select
              fullWidth
              label="Select Completed Shift Session"
              value={attendanceId}
              onChange={(e) => setAttendanceId(e.target.value)}
              helperText="Only fully completed shifts that haven't had overtime requested can be selected."
            >
              {eligibleRecords.map((option) => (
                <MenuItem key={option._id} value={option._id}>
                  {new Date(option.punchInTime).toLocaleDateString()} (Hours: {option.workingHours} hrs)
                </MenuItem>
              ))}
              {eligibleRecords.length === 0 && (
                <MenuItem disabled>No completed shifts available</MenuItem>
              )}
            </TextField>

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Reason for Overtime"
              placeholder="State why overtime is requested (e.g., Client deployment support)..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />

            {errorMsg && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {errorMsg}
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button variant="text" color="inherit" onClick={handleCloseDialog}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmitRequest}
            disabled={submitLoading || eligibleRecords.length === 0}
          >
            Submit Request
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OvertimeList;
