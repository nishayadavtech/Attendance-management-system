const bcrypt = require('bcryptjs');

const users = [];
const attendances = [];
const overtimeRequests = [];

function seedDemoData() {
  if (users.length > 0) return;

  const adminPassword = bcrypt.hashSync('Admin@123', 10);
  const managerPassword = bcrypt.hashSync('Manager@123', 10);
  const employeePassword = bcrypt.hashSync('Employee@123', 10);

  users.push(
    { id: 1, name: 'Admin User', email: 'admin@example.com', password: adminPassword, role: 'admin', department: 'Administration' },
    { id: 2, name: 'Manager User', email: 'manager@example.com', password: managerPassword, role: 'manager', department: 'HR' },
    { id: 3, name: 'Employee User', email: 'employee@example.com', password: employeePassword, role: 'employee', department: 'Engineering' }
  );

  attendances.push({
    id: 1,
    userId: 3,
    date: new Date().toISOString(),
    punchInTime: new Date(Date.now() - 1000 * 60 * 60 * 7).toISOString(),
    punchOutTime: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
    selfie: '',
    location: { latitude: 28.6139, longitude: 77.2090 },
    workingHours: 6,
    status: 'invalid',
    remarks: 'Needs verification',
    overtimeRequested: false,
    overtimeStatus: 'pending',
    createdAt: new Date().toISOString(),
  });
}

seedDemoData();

module.exports = { users, attendances, overtimeRequests, seedDemoData };
