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

  const isToday = (dateString) => {
    return new Date(dateString).toDateString() === new Date().toDateString();
  };

  // Employee Dashboard Calculations
  const todayRecord = records.find((r) => isToday(r.punchInTime));
  const totalHoursThisWeek = records
    .filter((r) => {
      const recordDate = new Date(r.punchInTime);
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return recordDate >= oneWeekAgo && r.punchOutTime;
    })
    .reduce((sum, r) => sum + (r.workingHours || 0), 0);

  // Manager / Admin Dashboard Calculations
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
      <Box sx={{ mb: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: '-1.5px', mb: 0.5 }}>
            Welcome back, {currentUser?.name}!
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '0.95rem' }}>
            Today is {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.
          </Typography>
        </Box>
        <Chip
          icon={currentUser?.role === 'admin' ? <AdminIcon sx={{ fontSize: '18px !important' }} /> : currentUser?.role === 'manager' ? <ManagerIcon sx={{ fontSize: '18px !important' }} /> : <WorkIcon sx={{ fontSize: '18px !important' }} />}
          label={`${currentUser?.role.toUpperCase()} • ${currentUser?.department}`}
          sx={{
            py: 2.2,
            px: 1.5,
            borderRadius: '14px',
            fontWeight: 800,
            fontSize: '0.75rem',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(14, 165, 233, 0.1) 100%)',
            border: '1px solid rgba(99, 102, 241, 0.15)',
            color: 'primary.main',
          }}
        />
      </Box>

      {/* Grid Content */}
      <Grid container spacing={4}>
        {/* Row 1 cards for stats */}
        {currentUser?.role === 'employee' ? (
          <>
            {/* EMPLOYEE WIDGETS */}
            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3.5 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 700 }}>
                    <ClockIcon fontSize="small" color="primary" /> TODAY'S STATUS
                  </Typography>
                  <Box sx={{ my: 4, display: 'flex', alignItems: 'center', gap: 2.5 }}>
                    <Avatar
                      sx={{
                        width: 60,
                        height: 60,
                        background: todayRecord
                          ? (todayRecord.punchOutTime
                            ? 'linear-gradient(135deg, #0284c7 0%, #0ea5e9 100%)'
                            : 'linear-gradient(135deg, #16a34a 0%, #22c55e 100%)')
                          : 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                        boxShadow: '0 8px 20px -6px rgba(0,0,0,0.15)',
                      }}
                    >
                      <CameraIcon sx={{ color: '#fff' }} />
                    </Avatar>
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-0.5px' }}>
                        {todayRecord ? (todayRecord.punchOutTime ? 'Punched Out' : 'Active Duty') : 'Not Checked In'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {todayRecord
                          ? `Clock In: ${new Date(todayRecord.punchInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                          : 'Please perform selfie verification'}
                      </Typography>
                    </Box>
                  </Box>
                  {todayRecord && !todayRecord.punchOutTime && (
                    <Box sx={{ mt: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          Working Shift Progress
                        </Typography>
                        <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700 }}>
                          Active
                        </Typography>
                      </Box>
                      <LinearProgress variant="indeterminate" sx={{ borderRadius: 5, height: 6 }} />
                    </Box>
                  )}
                </CardContent>
                <CardActions sx={{ px: 3.5, pb: 3.5, pt: 0 }}>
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
                <CardContent sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 3.5 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700 }}>
                    SHIFT LOGIC SUMMARY
                  </Typography>
                  <Box sx={{ my: 'auto', textAlign: 'center', py: 3 }}>
                    <div className="metric-pop">
                      {todayRecord ? `${todayRecord.workingHours || 0} hrs` : '0.00 hrs'}
                    </div>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, fontWeight: 500 }}>
                      Shift Hours logged today
                    </Typography>
                    {todayRecord && (
                      <Chip
                        label={todayRecord.workingHours >= 8 ? 'Completed (>= 8h)' : 'Incomplete (< 8h)'}
                        color={todayRecord.workingHours >= 8 ? 'success' : 'warning'}
                        sx={{ fontWeight: 750, px: 1, py: 1.8, fontSize: '0.7rem' }}
                      />
                    )}
                  </Box>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="caption" color="text.secondary" align="center" sx={{ fontWeight: 500 }}>
                    Standard shift requirements: 8 hours minimum.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3.5 }}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700 }}>
                    WEEKLY OVERVIEW
                  </Typography>
                  <Box sx={{ my: 3 }}>
                    <Typography variant="h3" sx={{ fontWeight: 900, mb: 1, letterSpacing: '-1px' }}>
                      {totalHoursThisWeek.toFixed(2)} hrs
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.85rem' }}>
                      Total working hours over the past 7 days.
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2, mt: 3.5 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        flex: 1,
                        textAlign: 'center',
                        borderRadius: '16px',
                        border: '1px solid rgba(22, 163, 74, 0.1)',
                        background: 'rgba(22, 163, 74, 0.02)',
                      }}
                    >
                      <Typography variant="h5" sx={{ fontWeight: 800, color: 'success.main' }}>
                        {records.filter(r => r.verificationStatus === 'valid').length}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>Valid</Typography>
                    </Paper>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 2,
                        flex: 1,
                        textAlign: 'center',
                        borderRadius: '16px',
                        border: '1px solid rgba(220, 38, 38, 0.1)',
                        background: 'rgba(220, 38, 38, 0.02)',
                      }}
                    >
                      <Typography variant="h5" sx={{ fontWeight: 800, color: 'error.main' }}>
                        {records.filter(r => r.verificationStatus === 'invalid').length}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>Invalid</Typography>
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
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3.5 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700 }} noWrap>
                      ACTIVE DUTY
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 900, my: 1, letterSpacing: '-1.5px' }}>
                      {activePunchesCount}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                      Currently clocked-in
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'rgba(22, 163, 74, 0.08)', color: 'success.main', width: 52, height: 52 }}>
                    <ClockIcon />
                  </Avatar>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3.5 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700 }} noWrap>
                      PENDING AUDITS
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 900, my: 1, letterSpacing: '-1.5px', color: 'warning.main' }}>
                      {pendingValidations.length}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                      Selfie checks required
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'rgba(217, 119, 6, 0.08)', color: 'warning.main', width: 52, height: 52 }}>
                    <PendingIcon />
                  </Avatar>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3.5 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700 }} noWrap>
                      OVERTIME QUEUE
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 900, my: 1, letterSpacing: '-1.5px', color: 'secondary.main' }}>
                      {pendingOTRequests.length}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                      Requests waiting audit
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'rgba(14, 165, 233, 0.08)', color: 'secondary.main', width: 52, height: 52 }}>
                    <OvertimeIcon />
                  </Avatar>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3.5 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700 }} noWrap>
                      LOGGED TODAY
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 900, my: 1, letterSpacing: '-1.5px' }}>
                      {todayRecords.length}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                      Total logs for today
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'rgba(99, 102, 241, 0.08)', color: 'primary.main', width: 52, height: 52 }}>
                    <ReportsIcon />
                  </Avatar>
                </CardContent>
              </Card>
            </Grid>
          </>
        )}

        {/* Dynamic Lists & Content Section */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 4, height: '100%', borderRadius: '24px', border: `1px solid ${theme.palette.divider}`, bgcolor: theme.palette.mode === 'light' ? '#fff' : 'rgba(17, 24, 39, 0.45)' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, letterSpacing: '-0.3px' }}>
              Recent Activity Feed
            </Typography>
            <Divider sx={{ mb: 3 }} />
            {records.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography color="text.secondary" sx={{ fontWeight: 500 }}>No recent attendance sessions logged.</Typography>
              </Box>
            ) : (
              <List sx={{ p: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {records.slice(0, 5).map((record, index) => (
                  <React.Fragment key={record._id}>
                    <ListItem sx={{ px: 2, py: 2, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, borderRadius: '16px', border: `1px solid ${theme.palette.divider}`, bgcolor: theme.palette.mode === 'light' ? 'rgba(0,0,0,0.01)' : 'rgba(255,255,255,0.01)' }}>
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Avatar
                          sx={{
                            width: 44,
                            height: 44,
                            border: `2px solid ${theme.palette.background.paper}`,
                            boxShadow: '0 4px 10px rgba(0,0,0,0.08)',
                            fontSize: '0.9rem',
                            fontWeight: 700,
                          }}
                        >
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
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.925rem' }}>
                              {currentUser.role === 'employee' ? 'Attendance Session' : record.user?.name}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5, fontWeight: 500 }}>
                              Date: {new Date(record.punchInTime).toLocaleDateString()} | In:{' '}
                              {new Date(record.punchInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              {record.punchOutTime
                                ? ` - Out: ${new Date(record.punchOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (${record.workingHours} hrs)`
                                : ' (Still clocked in)'}
                            </Typography>
                          }
                        />
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <Chip
                          label={record.workingHours >= 8 ? 'Completed' : 'Incomplete'}
                          size="small"
                          color={record.workingHours >= 8 ? 'success' : 'warning'}
                          sx={{ height: 24, fontSize: '0.675rem', fontWeight: 800 }}
                        />
                        <Chip
                          icon={record.verificationStatus === 'valid' ? <ValidIcon sx={{ fontSize: '13px !important' }} /> : record.verificationStatus === 'invalid' ? <InvalidIcon sx={{ fontSize: '13px !important' }} /> : <PendingIcon sx={{ fontSize: '13px !important' }} />}
                          label={record.verificationStatus.toUpperCase()}
                          size="small"
                          color={record.verificationStatus === 'valid' ? 'success' : record.verificationStatus === 'invalid' ? 'error' : 'default'}
                          sx={{ height: 24, fontSize: '0.675rem', fontWeight: 800 }}
                        />
                      </Box>
                    </ListItem>
                  </React.Fragment>
                ))}
              </List>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 4, height: '100%', display: 'flex', flexDirection: 'column', borderRadius: '24px', border: `1px solid ${theme.palette.divider}`, bgcolor: theme.palette.mode === 'light' ? '#fff' : 'rgba(17, 24, 39, 0.45)' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, letterSpacing: '-0.3px' }}>
              Verification Summary
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, my: 'auto', py: 1 }}>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>Valid Records</Typography>
                  <Typography variant="body2" color="success.main" sx={{ fontWeight: 800, fontSize: '0.85rem' }}>
                    {stats.valid} ({records.length ? Math.round((stats.valid / records.length) * 100) : 0}%)
                  </Typography>
                </Box>
                <LinearProgress variant="determinate" value={records.length ? (stats.valid / records.length) * 100 : 0} color="success" sx={{ height: 8, borderRadius: 5 }} />
              </Box>

              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>Invalid Sessions</Typography>
                  <Typography variant="body2" color="error.main" sx={{ fontWeight: 800, fontSize: '0.85rem' }}>
                    {stats.invalid} ({records.length ? Math.round((stats.invalid / records.length) * 100) : 0}%)
                  </Typography>
                </Box>
                <LinearProgress variant="determinate" value={records.length ? (stats.invalid / records.length) * 100 : 0} color="error" sx={{ height: 8, borderRadius: 5 }} />
              </Box>

              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>Pending Review</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 800, fontSize: '0.85rem' }}>
                    {stats.pending} ({records.length ? Math.round((stats.pending / records.length) * 100) : 0}%)
                  </Typography>
                </Box>
                <LinearProgress variant="determinate" value={records.length ? (stats.pending / records.length) * 100 : 0} color="inherit" sx={{ height: 8, borderRadius: 5, opacity: 0.3 }} />
              </Box>
            </Box>

            <Button
              variant="outlined"
              fullWidth
              sx={{ mt: 4, borderRadius: '12px', py: 1.2, fontWeight: 700 }}
              onClick={() => navigate('/reports')}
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
