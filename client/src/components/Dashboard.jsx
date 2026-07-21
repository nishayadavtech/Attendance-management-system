import React from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../features/authSlice';
import { useGetMeQuery, useGetAttendanceQuery, useGetOvertimeRequestsQuery } from '../app/api';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Avatar,
  Chip,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Divider,
  Paper,
  CardActions,
  LinearProgress,
} from '@mui/material';
import {
  CameraAlt as CameraIcon,
  AccessTime as ClockIcon,
  CheckCircle as ValidIcon,
  Error as InvalidIcon,
  HourglassEmpty as PendingIcon,
  ArrowForward as ArrowIcon,
  Work as WorkIcon,
  SupervisorAccount as ManagerIcon,
  AdminPanelSettings as AdminIcon,
  Schedule as OvertimeIcon,
  Assessment as ReportsIcon,
} from '@mui/icons-material';

const Dashboard = () => {
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const { data: me, isLoading: meLoading } = useGetMeQuery();
  const { data: attendanceData, isLoading: attLoading } = useGetAttendanceQuery();
  const { data: otData, isLoading: otLoading } = useGetOvertimeRequestsQuery();

  const loading = meLoading || attLoading || otLoading;

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress size={50} />
      </Box>
    );
  }

  const currentUser = me?.user || user;
  const records = attendanceData?.records || [];
  const otRequests = otData?.requests || [];

  // Helper: check if record is from today
  const isToday = (dateString) => {
    return new Date(dateString).toDateString() === new Date().toDateString();
  };

  // 1. Employee Dashboard Calculations
  const todayRecord = records.find((r) => isToday(r.punchInTime));
  const totalHoursThisWeek = records
    .filter((r) => {
      const recordDate = new Date(r.punchInTime);
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return recordDate >= oneWeekAgo && r.punchOutTime;
    })
    .reduce((sum, r) => sum + (r.workingHours || 0), 0);

  // 2. Manager / Admin Dashboard Calculations
  const todayRecords = records.filter((r) => isToday(r.punchInTime));
  const activePunchesCount = records.filter((r) => !r.punchOutTime).length;
  const pendingValidations = records.filter(
    (r) => r.punchOutTime && r.verificationStatus === 'pending'
  );
  const pendingOTRequests = otRequests.filter((req) => req.status === 'pending');

  const stats = {
    valid: records.filter((r) => r.verificationStatus === 'valid').length,
    invalid: records.filter((r) => r.verificationStatus === 'invalid').length,
    pending: records.filter((r) => r.verificationStatus === 'pending').length,
  };

  return (
    <Box>
      {/* Header Banner */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.5px', mb: 0.5 }}>
            Hello, {currentUser?.name}!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Today is {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.
          </Typography>
        </Box>
        <Chip
          icon={currentUser?.role === 'admin' ? <AdminIcon /> : currentUser?.role === 'manager' ? <ManagerIcon /> : <WorkIcon />}
          label={`${currentUser?.role.toUpperCase()} • ${currentUser?.department}`}
          color="primary"
          sx={{ py: 2, px: 1, borderRadius: '10px', fontWeight: 600 }}
        />
      </Box>

      {/* Grid Content */}
      <Grid container spacing={3.5}>
        {/* Row 1 cards for stats */}
        {currentUser?.role === 'employee' ? (
          <>
            {/* EMPLOYEE WIDGETS */}
            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" color="text.secondary" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ClockIcon fontSize="small" /> Today's Punch Status
                  </Typography>
                  <Box sx={{ my: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar
                      sx={{
                        width: 56,
                        height: 56,
                        bgcolor: todayRecord ? (todayRecord.punchOutTime ? 'info.light' : 'success.light') : 'error.light',
                      }}
                    >
                      <CameraIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 700 }}>
                        {todayRecord ? (todayRecord.punchOutTime ? 'Punched Out' : 'Active Duty') : 'Not Checked In'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {todayRecord
                          ? `In: ${new Date(todayRecord.punchInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                          : 'Please perform punch-in verification'}
                      </Typography>
                    </Box>
                  </Box>
                  {todayRecord && !todayRecord.punchOutTime && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                        Working Shift Progress
                      </Typography>
                      <LinearProgress variant="indeterminate" sx={{ borderRadius: 5, height: 6 }} />
                    </Box>
                  )}
                </CardContent>
                <CardActions sx={{ px: 2, pb: 2 }}>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => navigate('/attendance')}
                    endIcon={<ArrowIcon />}
                  >
                    Go to Punch Clock
                  </Button>
                </CardActions>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    Shift Working Hours Logic
                  </Typography>
                  <Box sx={{ my: 'auto', textAlign: 'center', py: 2 }}>
                    <Typography variant="h3" sx={{ fontWeight: 800, color: 'primary.main' }}>
                      {todayRecord ? `${todayRecord.workingHours || 0} hrs` : '0.00 hrs'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Shift Hours logged today
                    </Typography>
                    {todayRecord && (
                      <Chip
                        label={todayRecord.workingHours >= 8 ? 'Completed (>= 8h)' : 'Incomplete (< 8h)'}
                        color={todayRecord.workingHours >= 8 ? 'success' : 'warning'}
                        sx={{ fontWeight: 600 }}
                      />
                    )}
                  </Box>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="caption" color="text.secondary" align="center">
                    Standard shift requirements: 8 hours minimum.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    Weekly Summary
                  </Typography>
                  <Box sx={{ my: 2.5 }}>
                    <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
                      {totalHoursThisWeek.toFixed(2)} hrs
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Total working hours over the past 7 days.
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1.5, mt: 2 }}>
                    <Paper variant="outlined" sx={{ p: 1.5, flex: 1, textAlign: 'center' }}>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: 'success.main' }}>
                        {records.filter(r => r.verificationStatus === 'valid').length}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">Valid</Typography>
                    </Paper>
                    <Paper variant="outlined" sx={{ p: 1.5, flex: 1, textAlign: 'center' }}>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: 'error.main' }}>
                        {records.filter(r => r.verificationStatus === 'invalid').length}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">Invalid</Typography>
                    </Paper>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </>
        ) : (
          <>
            {/* MANAGER / ADMIN TEAM WIDGETS */}
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Active Pulses
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 800 }}>
                      {activePunchesCount}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Employees currently clocked-in
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'success.light', width: 48, height: 48 }}>
                    <ClockIcon />
                  </Avatar>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Pending Audits
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 800, color: 'warning.main' }}>
                      {pendingValidations.length}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Requires selfie validation
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'warning.light', width: 48, height: 48 }}>
                    <PendingIcon />
                  </Avatar>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Pending Overtime
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 800, color: 'secondary.main' }}>
                      {pendingOTRequests.length}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      OT requests waiting review
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'secondary.light', width: 48, height: 48 }}>
                    <OvertimeIcon />
                  </Avatar>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Logged Today
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 800 }}>
                      {todayRecords.length}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Total logs for today's date
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'primary.light', width: 48, height: 48 }}>
                    <ReportsIcon />
                  </Avatar>
                </CardContent>
              </Card>
            </Grid>
          </>
        )}

        {/* Dynamic Lists & Content Section */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              Recent Activity Feed
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {records.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Typography color="text.secondary">No recent attendance sessions logged.</Typography>
              </Box>
            ) : (
              <List sx={{ p: 0 }}>
                {records.slice(0, 5).map((record, index) => (
                  <React.Fragment key={record._id}>
                    <ListItem sx={{ px: 0, py: 1.5, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Avatar sx={{ bgcolor: 'grey.300', width: 40, height: 40 }}>
                          {record.selfie ? (
                            <Box
                              component="img"
                              src={record.selfie}
                              alt="selfie"
                              sx={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                            />
                          ) : (
                            record.user?.name.charAt(0).toUpperCase()
                          )}
                        </Avatar>
                        <ListItemText
                          primary={
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                              {currentUser.role === 'employee' ? 'Clock Session Logged' : record.user?.name}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="caption" color="text.secondary">
                              Date: {new Date(record.punchInTime).toLocaleDateString()} | In:{' '}
                              {new Date(record.punchInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              {record.punchOutTime
                                ? ` - Out: ${new Date(record.punchOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (${record.workingHours} hrs)`
                                : ' (Still clocked in)'}
                            </Typography>
                          }
                        />
                      </Box>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <Chip
                          label={record.workingHours >= 8 ? 'Completed' : 'Incomplete'}
                          size="small"
                          color={record.workingHours >= 8 ? 'success' : 'warning'}
                          variant="outlined"
                          sx={{ height: 24, fontSize: '0.75rem' }}
                        />
                        <Chip
                          icon={record.verificationStatus === 'valid' ? <ValidIcon sx={{ fontSize: '14px !important' }} /> : record.verificationStatus === 'invalid' ? <InvalidIcon sx={{ fontSize: '14px !important' }} /> : <PendingIcon sx={{ fontSize: '14px !important' }} />}
                          label={record.verificationStatus.toUpperCase()}
                          size="small"
                          color={record.verificationStatus === 'valid' ? 'success' : record.verificationStatus === 'invalid' ? 'error' : 'default'}
                          sx={{ height: 24, fontSize: '0.75rem', fontWeight: 600 }}
                        />
                      </Box>
                    </ListItem>
                    {index < Math.min(records.length, 5) - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              Verification Summary
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, my: 'auto', py: 1 }}>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>Valid Records</Typography>
                  <Typography variant="body2" color="success.main" sx={{ fontWeight: 700 }}>
                    {stats.valid} ({records.length ? Math.round((stats.valid / records.length) * 100) : 0}%)
                  </Typography>
                </Box>
                <LinearProgress variant="determinate" value={records.length ? (stats.valid / records.length) * 100 : 0} color="success" sx={{ height: 8, borderRadius: 5 }} />
              </Box>

              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>Invalid (Fake/Suspicious)</Typography>
                  <Typography variant="body2" color="error.main" sx={{ fontWeight: 700 }}>
                    {stats.invalid} ({records.length ? Math.round((stats.invalid / records.length) * 100) : 0}%)
                  </Typography>
                </Box>
                <LinearProgress variant="determinate" value={records.length ? (stats.invalid / records.length) * 100 : 0} color="error" sx={{ height: 8, borderRadius: 5 }} />
              </Box>

              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>Pending Review</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
                    {stats.pending} ({records.length ? Math.round((stats.pending / records.length) * 100) : 0}%)
                  </Typography>
                </Box>
                <LinearProgress variant="determinate" value={records.length ? (stats.pending / records.length) * 100 : 0} color="inherit" sx={{ height: 8, borderRadius: 5, opacity: 0.5 }} />
              </Box>
            </Box>

            <Button
              variant="outlined"
              fullWidth
              sx={{ mt: 3, borderRadius: '10px' }}
              onClick={() => {
                if (currentUser.role === 'employee') {
                  navigate('/reports');
                } else {
                  navigate('/reports');
                }
              }}
            >
              View Full History
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
