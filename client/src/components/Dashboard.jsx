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
import { useTheme } from '@mui/material/styles';

const Dashboard = () => {
  const navigate = useNavigate();
  const theme = useTheme();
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
          <Typography variant="body1" color="text.secondary" sx={{ fontSize: '0.9rem' }}>
            Today is {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.
          </Typography>
        </Box>
        <Chip
          icon={currentUser?.role === 'admin' ? <AdminIcon sx={{ fontSize: '16px !important' }} /> : currentUser?.role === 'manager' ? <ManagerIcon sx={{ fontSize: '16px !important' }} /> : <WorkIcon sx={{ fontSize: '16px !important' }} />}
          label={`${currentUser?.role.toUpperCase()} • ${currentUser?.department}`}
          sx={{
            py: 2,
            px: 1,
            borderRadius: '10px',
            fontWeight: 700,
            fontSize: '0.7rem',
            background: 'rgba(129, 140, 248, 0.08)',
            border: '1px solid rgba(129, 140, 248, 0.15)',
            color: 'primary.main',
          }}
        />
      </Box>

      {/* Grid Content */}
      <Grid container spacing={3}>
        {/* Row 1 cards for stats */}
        {currentUser?.role === 'employee' ? (
          <>
            {/* EMPLOYEE WIDGETS */}
            <Grid item xs={12} md={4}>
              <Card className="hover-card" sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <ClockIcon fontSize="inherit" color="primary" /> Today's Status
                  </Typography>
                  <Box sx={{ my: 3.5, display: 'flex', alignItems: 'center', gap: 2.5 }}>
                    <Avatar
                      sx={{
                        width: 52,
                        height: 52,
                        background: todayRecord
                          ? (todayRecord.punchOutTime
                            ? 'linear-gradient(135deg, #0284c7 0%, #0ea5e9 100%)'
                            : 'linear-gradient(135deg, #16a34a 0%, #22c55e 100%)')
                          : 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      }}
                    >
                      <CameraIcon sx={{ color: '#fff', fontSize: '20px' }} />
                    </Avatar>
                    <Box>
                      <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-0.5px' }}>
                        {todayRecord ? (todayRecord.punchOutTime ? 'Punched Out' : 'Active Duty') : 'Not Checked In'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.2, fontSize: '0.825rem' }}>
                        {todayRecord
                          ? `Clock In: ${new Date(todayRecord.punchInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                          : 'Please perform selfie check-in'}
                      </Typography>
                    </Box>
                  </Box>
                  {todayRecord && !todayRecord.punchOutTime && (
                    <Box sx={{ mt: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          Working Shift Progress
                        </Typography>
                        <Typography variant="caption" color="primary.main" sx={{ fontWeight: 700 }}>
                          Active
                        </Typography>
                      </Box>
                      <LinearProgress variant="indeterminate" sx={{ borderRadius: 99, height: 4 }} />
                    </Box>
                  )}
                </CardContent>
                <CardActions sx={{ px: 3, pb: 3, pt: 0 }}>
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
              <Card className="hover-card" sx={{ height: '100%' }}>
                <CardContent sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 3 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Shift Working Hours
                  </Typography>
                  <Box sx={{ my: 'auto', textAlign: 'center', py: 2 }}>
                    <div className="metric-pop">
                      {todayRecord ? `${todayRecord.workingHours || 0} hrs` : '0.00 hrs'}
                    </div>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, fontWeight: 500, fontSize: '0.85rem' }}>
                      Logged today
                    </Typography>
                    {todayRecord && (
                      <Chip
                        label={todayRecord.workingHours >= 8 ? 'Completed (>= 8h)' : 'Incomplete (< 8h)'}
                        color={todayRecord.workingHours >= 8 ? 'success' : 'warning'}
                        sx={{ fontWeight: 700, fontSize: '0.675rem' }}
                      />
                    )}
                  </Box>
                  <Divider sx={{ my: 1.5 }} />
                  <Typography variant="caption" color="text.secondary" align="center" sx={{ fontWeight: 500 }}>
                    Standard shift requirements: 8 hours minimum.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card className="hover-card" sx={{ height: '100%' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Weekly Overview
                  </Typography>
                  <Box sx={{ my: 2.5 }}>
                    <Typography variant="h3" sx={{ fontWeight: 850, mb: 0.5, letterSpacing: '-1px' }}>
                      {totalHoursThisWeek.toFixed(2)} hrs
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.825rem' }}>
                      Total working hours over the past 7 days.
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1.5, mt: 2.5 }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.5,
                        flex: 1,
                        textAlign: 'center',
                        borderRadius: '12px',
                        border: '1px solid rgba(34, 197, 94, 0.08)',
                        background: 'rgba(34, 197, 94, 0.01)',
                      }}
                    >
                      <Typography variant="h6" sx={{ fontWeight: 850, color: 'success.main', fontSize: '1.1rem' }}>
                        {records.filter(r => r.verificationStatus === 'valid').length}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.7rem' }}>Valid</Typography>
                    </Paper>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.5,
                        flex: 1,
                        textAlign: 'center',
                        borderRadius: '12px',
                        border: '1px solid rgba(220, 38, 38, 0.08)',
                        background: 'rgba(220, 38, 38, 0.01)',
                      }}
                    >
                      <Typography variant="h6" sx={{ fontWeight: 850, color: 'error.main', fontSize: '1.1rem' }}>
                        {records.filter(r => r.verificationStatus === 'invalid').length}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.7rem' }}>Invalid</Typography>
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
              <Card className="hover-card">
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }} noWrap>
                      Active Duty
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, letterSpacing: '-1.5px' }}>
                      {activePunchesCount}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', fontSize: '0.75rem' }}>
                      Employees clocked-in
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'rgba(22, 163, 74, 0.06)', color: 'success.main', width: 44, height: 44 }}>
                    <ClockIcon sx={{ fontSize: '20px' }} />
                  </Avatar>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card className="hover-card">
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }} noWrap>
                      Pending Audits
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, letterSpacing: '-1.5px', color: 'warning.main' }}>
                      {pendingValidations.length}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', fontSize: '0.75rem' }}>
                      Requires selfie validation
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'rgba(217, 119, 6, 0.06)', color: 'warning.main', width: 44, height: 44 }}>
                    <PendingIcon sx={{ fontSize: '20px' }} />
                  </Avatar>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card className="hover-card">
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }} noWrap>
                      Pending Overtime
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, letterSpacing: '-1.5px', color: 'secondary.main' }}>
                      {pendingOTRequests.length}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', fontSize: '0.75rem' }}>
                      OT queues in review
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'rgba(14, 165, 233, 0.06)', color: 'secondary.main', width: 44, height: 44 }}>
                    <OvertimeIcon sx={{ fontSize: '20px' }} />
                  </Avatar>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card className="hover-card">
                <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }} noWrap>
                      Logged Today
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, letterSpacing: '-1.5px' }}>
                      {todayRecords.length}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block', fontSize: '0.75rem' }}>
                      Total logs for today
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'rgba(99, 102, 241, 0.06)', color: 'primary.main', width: 44, height: 44 }}>
                    <ReportsIcon sx={{ fontSize: '20px' }} />
                  </Avatar>
                </CardContent>
              </Card>
            </Grid>
          </>
        )}

        {/* Dynamic Lists & Content Section */}
        <Grid item xs={12} md={8}>
          <Paper elevation={0} sx={{ p: 3.5, height: '100%', borderRadius: '20px' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5, letterSpacing: '-0.3px', fontSize: '1.05rem' }}>
              Recent Activity Feed
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {records.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Typography color="text.secondary" sx={{ fontSize: '0.875rem' }}>No recent attendance sessions logged.</Typography>
              </Box>
            ) : (
              <List sx={{ p: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {records.slice(0, 5).map((record, index) => (
                  <React.Fragment key={record._id}>
                    <ListItem
                      sx={{
                        px: 2,
                        py: 1.8,
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 1.5,
                        borderRadius: '12px',
                        border: `1px solid ${theme.palette.divider}`,
                        bgcolor: theme.palette.mode === 'light' ? 'rgba(0,0,0,0.005)' : 'rgba(255,255,255,0.005)',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          transform: 'translateX(2px)',
                          borderColor: theme.palette.mode === 'light' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.08)',
                        }
                      }}
                    >
                      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Avatar
                          sx={{
                            width: 36,
                            height: 36,
                            fontSize: '0.85rem',
                            fontWeight: 700,
                            border: `2px solid ${theme.palette.background.paper}`,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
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
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.875rem' }}>
                              {currentUser.role === 'employee' ? 'Clock Session' : record.user?.name}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.3, fontSize: '0.75rem' }}>
                              Date: {new Date(record.punchInTime).toLocaleDateString()} | In:{' '}
                              {new Date(record.punchInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              {record.punchOutTime
                                ? ` - Out: ${new Date(record.punchOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (${record.workingHours} hrs)`
                                : ' (Active)'}
                            </Typography>
                          }
                        />
                      </Box>
                      <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}>
                        <Chip
                          label={record.workingHours >= 8 ? 'Completed' : 'Incomplete'}
                          size="small"
                          color={record.workingHours >= 8 ? 'success' : 'warning'}
                          sx={{ height: 22, fontSize: '0.625rem', fontWeight: 800, borderRadius: '6px' }}
                        />
                        <Chip
                          icon={record.verificationStatus === 'valid' ? <ValidIcon sx={{ fontSize: '12px !important' }} /> : record.verificationStatus === 'invalid' ? <InvalidIcon sx={{ fontSize: '12px !important' }} /> : <PendingIcon sx={{ fontSize: '12px !important' }} />}
                          label={record.verificationStatus.toUpperCase()}
                          size="small"
                          color={record.verificationStatus === 'valid' ? 'success' : record.verificationStatus === 'invalid' ? 'error' : 'default'}
                          sx={{ height: 22, fontSize: '0.625rem', fontWeight: 800, borderRadius: '6px' }}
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
          <Paper elevation={0} sx={{ p: 3.5, height: '100%', display: 'flex', flexDirection: 'column', borderRadius: '20px' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5, letterSpacing: '-0.3px', fontSize: '1.05rem' }}>
              Verification Stats
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, my: 'auto', py: 1 }}>
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>Valid Records</Typography>
                  <Typography variant="caption" color="success.main" sx={{ fontWeight: 800 }}>
                    {stats.valid} ({records.length ? Math.round((stats.valid / records.length) * 100) : 0}%)
                  </Typography>
                </Box>
                <LinearProgress variant="determinate" value={records.length ? (stats.valid / records.length) * 100 : 0} color="success" sx={{ height: 5, borderRadius: 99 }} />
              </Box>

              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>Invalid Records</Typography>
                  <Typography variant="caption" color="error.main" sx={{ fontWeight: 800 }}>
                    {stats.invalid} ({records.length ? Math.round((stats.invalid / records.length) * 100) : 0}%)
                  </Typography>
                </Box>
                <LinearProgress variant="determinate" value={records.length ? (stats.invalid / records.length) * 100 : 0} color="error" sx={{ height: 5, borderRadius: 99 }} />
              </Box>

              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>Pending Audits</Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800 }}>
                    {stats.pending} ({records.length ? Math.round((stats.pending / records.length) * 100) : 0}%)
                  </Typography>
                </Box>
                <LinearProgress variant="determinate" value={records.length ? (stats.pending / records.length) * 100 : 0} color="inherit" sx={{ height: 5, borderRadius: 99, opacity: 0.2 }} />
              </Box>
            </Box>

            <Button
              variant="outlined"
              fullWidth
              sx={{ mt: 3, borderRadius: '10px', py: 1.1, fontWeight: 700, fontSize: '0.8rem' }}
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
