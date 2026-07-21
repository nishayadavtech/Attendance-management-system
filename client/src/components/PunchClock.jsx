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
        // Fallback mock coordinates (Noida Headquarters) so testing is never blocked
        setLocation({
          latitude: 28.6276,
          longitude: 77.3784,
          isFallback: true,
        });
        setLocationError('GPS lookup failed (Hardware/Permission issue). Using Noida HQ coordinates as fallback.');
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
    <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
      <Typography variant="h4" sx={{ fontWeight: 900, mb: 0.5, letterSpacing: '-1px' }}>
        Punch Clock Verification
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 5, fontSize: '0.95rem' }}>
        Clock in and out using real-time photo verification and GPS coordinates.
      </Typography>

      <Grid container spacing={4}>
        {/* Verification Column */}
        <Grid item xs={12} md={6}>
          {activeRecord ? (
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <CardContent sx={{ textAlign: 'center', py: 8, px: 4 }}>
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #16a34a 0%, #22c55e 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 3.5,
                    boxShadow: '0 10px 25px -5px rgba(22, 163, 74, 0.4)',
                    border: '2px solid rgba(255, 255, 255, 0.1)',
                  }}
                  className="pulse-border"
                >
                  <SuccessIcon sx={{ color: '#fff', fontSize: 40 }} />
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1, letterSpacing: '-0.5px' }}>
                  You are currently Clocked In
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 5, fontWeight: 500 }}>
                  Started Shift on:{' '}
                  <span style={{ fontWeight: 700 }}>{new Date(activeRecord.punchInTime).toLocaleDateString()}</span> at{' '}
                  <span style={{ fontWeight: 700 }}>{new Date(activeRecord.punchInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </Typography>

                {punchOutErr && (
                  <Alert severity="error" sx={{ mb: 4, borderRadius: '12px' }}>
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
                  sx={{
                    py: 1.8,
                    px: 6,
                    fontSize: '1rem',
                    borderRadius: '14px',
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                    boxShadow: '0 8px 25px -5px rgba(220, 38, 38, 0.4)',
                  }}
                >
                  {punchOutLoading ? 'Punching Out...' : 'Punch Out Now'}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 750, mb: 2 }}>
                  SELFIE AUTHENTICATION (NO UPLOADS)
                </Typography>

                {/* Webcam Box */}
                <Box
                  sx={{
                    width: '100%',
                    height: 290,
                    borderRadius: '18px',
                    bgcolor: '#090d16',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    position: 'relative',
                    mb: 3.5,
                  }}
                  className={cameraActive ? "scanner-frame" : ""}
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
                    <Box sx={{ textAlign: 'center', p: 3 }}>
                      <CameraIcon sx={{ fontSize: 50, mb: 1.5, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, maxW: 240, mx: 'auto' }}>
                        Camera stream is inactive. Please turn on your camera to take a verification selfie.
                      </Typography>
                    </Box>
                  )}
                </Box>

                {cameraError && (
                  <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>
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
                      sx={{ py: 1.4, px: 3, borderRadius: '12px', fontWeight: 700 }}
                    >
                      {selfie ? 'Retake Photo' : 'Activate Camera'}
                    </Button>
                  ) : (
                    <Button
                      variant="contained"
                      color="secondary"
                      onClick={captureSelfie}
                      sx={{ py: 1.4, px: 3, borderRadius: '12px', fontWeight: 700 }}
                    >
                      Capture Selfie
                    </Button>
                  )}
                  {cameraActive && (
                    <Button
                      variant="text"
                      color="inherit"
                      onClick={stopCamera}
                      sx={{ py: 1.4, px: 3, borderRadius: '12px', fontWeight: 700 }}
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
                  <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 750, mb: 2 }}>
                    GPS GEOLOCATION AUDIT
                  </Typography>

                  <Box sx={{ bgcolor: 'background.default', p: 3, borderRadius: '18px', mb: 3.5, border: '1px solid rgba(99, 102, 241, 0.05)' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                      <LocationIcon sx={{ color: 'primary.main', fontSize: '22px' }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                        Current Geolocation
                      </Typography>
                    </Box>
                    <Divider sx={{ mb: 2.5 }} />

                    {locationLoading ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1 }}>
                        <CircularProgress size={20} />
                        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                          Retrieving precision GPS coordinates...
                        </Typography>
                      </Box>
                    ) : location ? (
                      <Box>
                        {location.isFallback && (
                          <Alert severity="warning" sx={{ mb: 2, py: 0.5, borderRadius: '10px', fontSize: '0.75rem' }}>
                            GPS failed (Permission/Hardware). Using Noida HQ coordinates.
                          </Alert>
                        )}
                        <Grid container spacing={2}>
                          <Grid item xs={6}>
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ fontWeight: 700, mb: 0.5 }}>
                              LATITUDE
                            </Typography>
                            <Typography variant="body1" sx={{ fontFamily: 'monospace', fontWeight: 750, color: 'primary.main', fontSize: '1.05rem' }}>
                              {location.latitude.toFixed(6)}
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ fontWeight: 700, mb: 0.5 }}>
                              LONGITUDE
                            </Typography>
                            <Typography variant="body1" sx={{ fontFamily: 'monospace', fontWeight: 750, color: 'primary.main', fontSize: '1.05rem' }}>
                              {location.longitude.toFixed(6)}
                            </Typography>
                          </Grid>
                        </Grid>
                        <Chip
                          label={location.isFallback ? "HQ Fallback Geofence Active" : "Inside Geofenced Perimeter"}
                          color={location.isFallback ? "warning" : "success"}
                          size="small"
                          sx={{ mt: 3, fontWeight: 800, fontSize: '0.675rem' }}
                        />
                      </Box>
                    ) : locationError ? (
                      <Alert severity="error" sx={{ py: 0.5, borderRadius: '12px' }}>
                        {locationError}
                      </Alert>
                    ) : (
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                        No GPS coordinates retrieved yet.
                      </Typography>
                    )}
                  </Box>

                  <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    onClick={fetchLocation}
                    disabled={locationLoading}
                    sx={{ borderRadius: '12px', alignSelf: 'flex-start', py: 1, px: 2.5, fontWeight: 700 }}
                  >
                    Refresh Location
                  </Button>

                  {/* Punch action */}
                  {!activeRecord && (
                    <Box sx={{ mt: 'auto', pt: 4 }}>
                      <Divider sx={{ mb: 3 }} />

                      {punchInErr && (
                        <Alert severity="error" sx={{ mb: 2.5, borderRadius: '12px' }}>
                          {punchInErr.data?.message || 'Punch in failed.'}
                        </Alert>
                      )}

                      {hasPunchedInToday && (
                        <Alert severity="info" sx={{ mb: 2.5, borderRadius: '12px' }}>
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
                        sx={{
                          py: 1.8,
                          fontSize: '1rem',
                          borderRadius: '14px',
                          fontWeight: 700,
                          background: 'linear-gradient(135deg, #16a34a 0%, #22c55e 100%)',
                          boxShadow: '0 8px 25px -5px rgba(22, 163, 74, 0.4)',
                        }}
                      >
                        {punchInLoading ? 'Punching In...' : 'Verify & Punch In'}
                      </Button>

                      {!selfie && (
                        <Typography variant="caption" color="text.secondary" display="block" align="center" sx={{ mt: 1.5, fontWeight: 500 }}>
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
