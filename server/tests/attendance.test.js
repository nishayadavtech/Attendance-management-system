const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateStats, normalizeAttendanceStatus, resolveAttendanceStatus, getDistance, resolveGeofenceStatus } = require('../src/utils/attendanceUtils');

test('calculateStats returns correct counts', () => {
  const records = [
    { employeeName: 'Asha', status: 'present' },
    { employeeName: 'Ravi', status: 'absent' },
    { employeeName: 'Nina', status: 'late' },
  ];

  const stats = calculateStats(records);

  assert.equal(stats.present, 1);
  assert.equal(stats.absent, 1);
  assert.equal(stats.late, 1);
  assert.equal(stats.total, 3);
});

test('normalizeAttendanceStatus maps values to a consistent format', () => {
  assert.equal(normalizeAttendanceStatus('PRESENT'), 'present');
  assert.equal(normalizeAttendanceStatus('Late'), 'late');
  assert.equal(normalizeAttendanceStatus('Absent'), 'absent');
});

test('resolveAttendanceStatus marks completed and incomplete based on hours', () => {
  assert.equal(resolveAttendanceStatus(8), 'completed');
  assert.equal(resolveAttendanceStatus(7.5), 'incomplete');
});

test('getDistance calculates distance accurately using Haversine formula', () => {
  // Bangalore to Mysore is ~128 km straight line
  const dist = getDistance(12.9716, 77.5946, 12.2958, 76.6394);
  assert.ok(dist > 127000 && dist < 129000);
  assert.equal(getDistance(12.9716, 77.5946, 12.9716, 77.5946), 0);
});

test('resolveGeofenceStatus detects inside and outside perimeter correctly', () => {
  const centerLat = 12.9716;
  const centerLng = 77.5946;
  const radius = 500; // 500m
  
  assert.equal(resolveGeofenceStatus(12.9720, 77.5946, centerLat, centerLng, radius), 'inside');
  assert.equal(resolveGeofenceStatus(13.0100, 77.5946, centerLat, centerLng, radius), 'outside');
  assert.equal(resolveGeofenceStatus(undefined, undefined, centerLat, centerLng, radius), 'unknown');
});
