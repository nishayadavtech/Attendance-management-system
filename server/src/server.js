const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const logger = require('./config/logger');
const connectDB = require('./config/db');
const { auth, authorize } = require('./middleware/auth');
const User = require('./models/User');
const Attendance = require('./models/Attendance');
const OvertimeRequest = require('./models/OvertimeRequest');
const { resolveAttendanceStatus, resolveGeofenceStatus, calculateStats } = require('./utils/attendanceUtils');
const { sendWelcomeEmail } = require('./utils/email');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increased limit to accommodate Base64 selfie uploads

connectDB();

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Attendance API is running' });
});

// Signup Route
app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password, role = 'employee', department = 'General' } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword, role, department });
    await user.save();

    // Send welcome email asynchronously
    sendWelcomeEmail(email, name, role, department).catch((err) => {
      logger.error(`Welcome email background transmission failed for ${email}:`, err);
    });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '8h' });
    logger.info(`New user registered: ${email}`);
    res.status(201).json({ token, user: { id: user._id, name, email, role, department } });
  } catch (error) {
    logger.error('Error during signup:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login Route
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '8h' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, department: user.department } });
  } catch (error) {
    logger.error('Error during login:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get Current User Profile
app.get('/api/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({ user });
  } catch (error) {
    logger.error('Error fetching user profile:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get Attendance Records (scoped by role)
app.get('/api/attendance', auth, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'employee') {
      query = { user: req.user.id };
    } else if (req.user.role === 'manager') {
      // Find user records in the same department
      const teamUsers = await User.find({ department: req.user.department });
      const teamUserIds = teamUsers.map((u) => u._id);
      query = { user: { $in: teamUserIds } };
    }
    // Admin role queries all records

    const records = await Attendance.find(query).populate('user', 'name email department role').sort({ createdAt: -1 });
    res.json({ records, count: records.length });
  } catch (error) {
    logger.error('Error fetching attendance records:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Punch In Route
app.post('/api/attendance/punch-in', auth, async (req, res) => {
  const { selfie, location, date } = req.body;
  try {
    // Check if user already has an active punch-in (no punchOutTime)
    const activeRecord = await Attendance.findOne({ user: req.user.id, punchOutTime: { $exists: false } });
    if (activeRecord) {
      return res.status(400).json({ message: 'You have an active session. Please punch out first.' });
    }

    // Process geofencing
    const centerLat = process.env.GEOFENCE_LAT || 12.9716; // default Bangalore
    const centerLng = process.env.GEOFENCE_LNG || 77.5946;
    const radius = process.env.GEOFENCE_RADIUS || 50000; // default 50km radius for test flexibility

    let geofenceStatus = 'unknown';
    if (location && location.latitude && location.longitude) {
      geofenceStatus = resolveGeofenceStatus(location.latitude, location.longitude, centerLat, centerLng, radius);
    }

    const newAttendance = new Attendance({
      user: req.user.id,
      punchInTime: date || new Date(),
      selfie,
      location,
      geofenceStatus,
      status: 'pending',
      verificationStatus: 'pending',
    });
    await newAttendance.save();
    logger.info(`Punch-in recorded for ${req.user.email} (Geofence: ${geofenceStatus})`);
    res.status(201).json({ record: newAttendance });
  } catch (error) {
    logger.error('Error during punch-in:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Punch Out Route (by ID)
app.post('/api/attendance/punch-out/:id', auth, async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    if (attendance.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'User not authorized to punch out for this record' });
    }

    if (attendance.punchOutTime) {
      return res.status(400).json({ message: 'Already punched out' });
    }

    attendance.punchOutTime = new Date();
    const start = new Date(attendance.punchInTime);
    const end = new Date(attendance.punchOutTime);
    const hours = Math.max(0, (end - start) / (1000 * 60 * 60));
    attendance.workingHours = Number(hours.toFixed(2));
    attendance.status = resolveAttendanceStatus(attendance.workingHours);

    await attendance.save();
    logger.info(`Punch-out recorded for ${req.user.email}`);
    res.json({ record: attendance });
  } catch (error) {
    logger.error('Error during punch-out:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// General Punch Out Route (automatically finds active record)
app.post('/api/attendance/punch-out', auth, async (req, res) => {
  try {
    const attendance = await Attendance.findOne({ user: req.user.id, punchOutTime: { $exists: false } });
    if (!attendance) {
      return res.status(400).json({ message: 'No active punch-in record found for this user.' });
    }

    attendance.punchOutTime = new Date();
    const start = new Date(attendance.punchInTime);
    const end = new Date(attendance.punchOutTime);
    const hours = Math.max(0, (end - start) / (1000 * 60 * 60));
    attendance.workingHours = Number(hours.toFixed(2));
    attendance.status = resolveAttendanceStatus(attendance.workingHours);

    await attendance.save();
    logger.info(`Punch-out auto-recorded for ${req.user.email}`);
    res.json({ record: attendance });
  } catch (error) {
    logger.error('Error during punch-out auto:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Overtime Request Route
app.post('/api/overtime/request', auth, async (req, res) => {
  const { attendanceId, reason } = req.body;
  try {
    const attendance = await Attendance.findById(attendanceId);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    if (attendance.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'User not authorized to request overtime for this record' });
    }

    const existingRequest = await OvertimeRequest.findOne({ attendance: attendanceId });
    if (existingRequest) {
      return res.status(400).json({ message: 'Overtime request already exists for this record' });
    }

    const newOvertimeRequest = new OvertimeRequest({
      attendance: attendanceId,
      user: req.user.id,
      reason,
    });

    await newOvertimeRequest.save();

    attendance.overtimeRequested = true;
    attendance.overtimeStatus = 'pending';
    await attendance.save();

    res.status(201).json({ request: newOvertimeRequest });
  } catch (error) {
    logger.error('Error requesting overtime:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get Overtime Requests (scoped by role)
app.get('/api/overtime', auth, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'employee') {
      query = { user: req.user.id };
    } else if (req.user.role === 'manager') {
      const teamUsers = await User.find({ department: req.user.department });
      const teamUserIds = teamUsers.map((u) => u._id);
      query = { user: { $in: teamUserIds } };
    }

    const requests = await OvertimeRequest.find(query)
      .populate('user', 'name email department role')
      .populate('attendance')
      .sort({ createdAt: -1 });
    res.json({ requests });
  } catch (error) {
    logger.error('Error fetching overtime requests:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update Overtime Status (Manager / Admin)
app.patch('/api/overtime/:id', auth, authorize('manager', 'admin'), async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid overtime status. Use approved or rejected.' });
  }
  try {
    const request = await OvertimeRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Overtime request not found' });
    }

    request.status = status;
    await request.save();

    const attendance = await Attendance.findById(request.attendance);
    if (attendance) {
      attendance.overtimeStatus = status;
      await attendance.save();
    }
    res.json({ request });
  } catch (error) {
    logger.error('Error updating overtime request:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Verify/Audit Attendance Record (Manager / Admin)
app.patch('/api/attendance/verify/:id', auth, authorize('manager', 'admin'), async (req, res) => {
  const { status, remarks } = req.body;
  if (!['valid', 'invalid'].includes(status)) {
    return res.status(400).json({ message: 'Invalid verification status. Use valid or invalid.' });
  }
  try {
    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    attendance.verificationStatus = status;
    if (remarks !== undefined) {
      attendance.remarks = remarks;
    }
    await attendance.save();
    res.json({ record: attendance });
  } catch (error) {
    logger.error('Error verifying attendance:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get User Administration List (Admin only)
app.get('/api/users', auth, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ name: 1 });
    res.json({ users });
  } catch (error) {
    logger.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Modify User Role / Department (Admin only - critical for testing RBAC)
app.patch('/api/users/:id', auth, authorize('admin'), async (req, res) => {
  const { role, department } = req.body;
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (role) {
      if (!['employee', 'manager', 'admin'].includes(role)) {
        return res.status(400).json({ message: 'Invalid role' });
      }
      user.role = role;
    }
    if (department) {
      user.department = department;
    }
    await user.save();
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, department: user.department } });
  } catch (error) {
    logger.error('Error updating user:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Reports route (with range and user filters)
app.get('/api/reports', auth, async (req, res) => {
  const { startDate, endDate, userId } = req.query;
  try {
    let query = {};
    if (req.user.role === 'employee') {
      query = { user: req.user.id };
    } else if (req.user.role === 'manager') {
      const teamUsers = await User.find({ department: req.user.department });
      const teamUserIds = teamUsers.map((u) => u._id);
      query = { user: { $in: teamUserIds } };
    }

    if (userId && req.user.role !== 'employee') {
      query.user = userId;
    }

    if (startDate || endDate) {
      query.punchInTime = {};
      if (startDate) {
        query.punchInTime.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.punchInTime.$lte = end;
      }
    }

    const reports = await Attendance.find(query).populate('user', 'name email department role').sort({ punchInTime: -1 });
    res.json({ reports });
  } catch (error) {
    logger.error('Error fetching reports:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});

module.exports = app;
