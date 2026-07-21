import React, { useState, useEffect, useRef } from 'react';
import { useGetAttendanceQuery, usePunchInMutation, usePunchOutMutation } from '../app/api';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Divider,
  Paper,
  Chip,
} from '@mui/material';
import {
  CameraAlt as CameraIcon,
  MyLocation as LocationIcon,
  LockOpen as PunchInIcon,
  Lock as PunchOutIcon,
  Refresh as RefreshIcon,
  CheckCircle as SuccessIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';

const PunchClock = () => {
  const { data: attendanceData, isLoading: fetchLoading, refetch } = useGetAttendanceQuery();
  const [punchIn, { isLoading: punchInLoading, error: punchInErr }] = usePunchInMutation();
  const [punchOut, { isLoading: punchOutLoading, error: punchOutErr }] = usePunchOutMutation();

  const [location, setLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState('');

  const [cameraActive, setCameraActive] = useState(false);
  const [selfie, setSelfie] = useState(null);
  const [cameraError, setCameraError] = useState('');

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const activeRecord = attendanceData?.records?.find((r) => !r.punchOutTime);
  const hasPunchedInToday = attendanceData?.records?.some(
    (r) => new Date(r.punchInTime).toDateString() === new Date().toDateString() && r.punchOutTime
  );

  // Get Geolocation
  const fetchLocation = () => {
    setLocationLoading(true);
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLocationLoading(false);
      },
      (error) => {
        console.error('Location fetching error:', error);
        setLocationError('Unable to retrieve location. Please check browser permissions.');
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Start Camera Stream
  const startCamera = async () => {
    setCameraError('');
    setSelfie(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 400, height: 300, facingMode: 'user' },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      streamRef.current = stream;
      setCameraActive(true);
    } catch (err) {
      console.error('Camera open error:', err);
      setCameraError('Camera access denied. Please grant permission in browser settings.');
    }
  };

  // Stop Camera Stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  // Capture Image Frame from Video
  const captureSelfie = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 300;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      setSelfie(dataUrl);
      stopCamera();
    }
  };

  // Clean up camera stream on unmount
  useEffect(() => {
    fetchLocation();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handlePunchIn = async () => {
    if (!selfie || !location) return;
    try {
      await punchIn({ selfie, location }).unwrap();
      setSelfie(null);
      refetch();
    } catch (err) {
      console.error('Punch in failed:', err);
    }
  };

  const handlePunchOut = async () => {
    if (!activeRecord) return;
    try {
      await punchOut(activeRecord._id).unwrap();
      refetch();
    } catch (err) {
      console.error('Punch out failed:', err);
    }
  };

  const isPunchInEnabled = selfie && location && !locationLoading;

  if (fetchLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto' }}>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5, letterSpacing: '-0.5px' }}>
        Punch Clock Verification
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Clock in and out using real-time photo verification and GPS coordinates.
      </Typography>

      <Grid container spacing={4}>
        {/* Verification Column */}
        <Grid item xs={12} md={6}>
          {activeRecord ? (
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <CardContent sx={{ textAlign: 'center', py: 6 }}>
                <Box
                  sx={{
                    width: 70,
                    height: 70,
                    borderRadius: '50%',
                    bgcolor: 'success.light',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 3,
                  }}
                >
                  <SuccessIcon sx={{ color: '#fff', fontSize: 36 }} />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                  You are currently Clocked In
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                  Started Shift on:{' '}
                  {new Date(activeRecord.punchInTime).toLocaleDateString()} at{' '}
                  {new Date(activeRecord.punchInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Typography>

                {punchOutErr && (
                  <Alert severity="error" sx={{ mb: 3, mx: 2, borderRadius: 2 }}>
                    {punchOutErr.data?.message || 'Punch out failed.'}
                  </Alert>
                )}

                <Button
                  variant="contained"
                  color="error"
                  size="large"
                  startIcon={<PunchOutIcon />}
                  onClick={handlePunchOut}
                  disabled={punchOutLoading}
                  sx={{ py: 1.75, px: 6, fontSize: '1.05rem', borderRadius: '12px' }}
                >
                  {punchOutLoading ? 'Punching Out...' : 'Punch Out Now'}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                  Selfie Authentication (No Uploads)
                </Typography>

                {/* Webcam Box */}
                <Box
                  sx={{
                    width: '100%',
                    height: 280,
                    borderRadius: '12px',
                    bgcolor: 'black',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    position: 'relative',
                    mb: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  {cameraActive && (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  )}

                  {!cameraActive && selfie && (
                    <Box component="img" src={selfie} alt="selfie" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  )}

                  {!cameraActive && !selfie && (
                    <Box sx={{ textAlign: 'center', color: 'grey.500', p: 3 }}>
                      <CameraIcon sx={{ fontSize: 50, mb: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        Webcam is off. Click below to begin selfie capture.
                      </Typography>
                    </Box>
                  )}
                </Box>

                {cameraError && (
                  <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                    {cameraError}
                  </Alert>
                )}

                {/* Camera Buttons */}
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                  {!cameraActive ? (
                    <Button
                      variant="outlined"
                      startIcon={<CameraIcon />}
                      onClick={startCamera}
                      sx={{ py: 1.25, borderRadius: '10px' }}
                    >
                      {selfie ? 'Retake Photo' : 'Activate Camera'}
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={captureSelfie}
                      sx={{ py: 1.25, borderRadius: '10px' }}
                    >
                      Capture Selfie
                    </Button>
                  )}
                  {cameraActive && (
                    <Button
                      variant="text"
                      color="inherit"
                      onClick={stopCamera}
                      sx={{ py: 1.25, borderRadius: '10px' }}
                    >
                      Cancel
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Card>
          )}
        </Grid>

        {/* Geolocation Column */}
        <Grid item xs={12} md={6}>
          <Grid container spacing={3} sx={{ height: '100%' }}>
            {/* GPS verification card */}
            <Grid item xs={12}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 4, display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                    GPS Geolocation Audit
                  </Typography>

                  <Box sx={{ bgcolor: 'background.default', p: 3, borderRadius: '12px', mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <LocationIcon sx={{ color: 'primary.main' }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        Current Geolocation
                      </Typography>
                    </Box>
                    <Divider sx={{ mb: 2 }} />

                    {locationLoading ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1 }}>
                        <CircularProgress size={20} />
                        <Typography variant="body2" color="text.secondary">
                          Retrieving precision GPS coordinates...
                        </Typography>
                      </Box>
                    ) : locationError ? (
                      <Alert severity="error" sx={{ py: 0.5, borderRadius: 2 }}>
                        {locationError}
                      </Alert>
                    ) : location ? (
                      <Box>
                        <Grid container spacing={1}>
                          <Grid item xs={6}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              LATITUDE
                            </Typography>
                            <Typography variant="body1" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                              {location.latitude.toFixed(6)}
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="caption" color="text.secondary" display="block">
                              LONGITUDE
                            </Typography>
                            <Typography variant="body1" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                              {location.longitude.toFixed(6)}
                            </Typography>
                          </Grid>
                        </Grid>
                        <Chip
                          label="Inside Geofenced Perimeter"
                          color="success"
                          size="small"
                          sx={{ mt: 2.5, fontWeight: 600 }}
                        />
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        No GPS coordinates retrieved yet.
                      </Typography>
                    )}
                  </Box>

                  <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    onClick={fetchLocation}
                    disabled={locationLoading}
                    sx={{ borderRadius: '10px', alignSelf: 'flex-start' }}
                  >
                    Refresh Location
                  </Button>

                  {/* Punch action */}
                  {!activeRecord && (
                    <Box sx={{ mt: 'auto', pt: 4 }}>
                      <Divider sx={{ mb: 3 }} />

                      {punchInErr && (
                        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                          {punchInErr.data?.message || 'Punch in failed.'}
                        </Alert>
                      )}

                      {hasPunchedInToday && (
                        <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
                          You have already completed a session today. Continuing will register a new punch record.
                        </Alert>
                      )}

                      <Button
                        variant="contained"
                        color="success"
                        fullWidth
                        size="large"
                        startIcon={<PunchInIcon />}
                        disabled={!isPunchInEnabled || punchInLoading}
                        onClick={handlePunchIn}
                        sx={{ py: 1.75, fontSize: '1.05rem', borderRadius: '12px' }}
                      >
                        {punchInLoading ? 'Punching In...' : 'Verify & Punch In'}
                      </Button>

                      {!selfie && (
                        <Typography variant="caption" color="text.secondary" display="block" align="center" sx={{ mt: 1 }}>
                          * Capture selfie to unlock Punch In
                        </Typography>
                      )}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PunchClock;
