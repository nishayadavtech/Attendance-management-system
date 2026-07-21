function normalizeAttendanceStatus(status) {
  if (!status) return 'unknown';
  return status.toString().trim().toLowerCase();
}

function resolveAttendanceStatus(hours) {
  return Number(hours) >= 8 ? 'completed' : 'incomplete';
}

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // metres
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // in metres
}

function resolveGeofenceStatus(lat, lng, centerLat, centerLng, radiusMeters) {
  if (lat === undefined || lng === undefined || !centerLat || !centerLng) return 'unknown';
  const dist = getDistance(Number(lat), Number(lng), Number(centerLat), Number(centerLng));
  return dist <= Number(radiusMeters) ? 'inside' : 'outside';
}

function calculateStats(records = []) {
  const stats = { present: 0, absent: 0, late: 0, total: records.length };

  records.forEach((record) => {
    const normalized = normalizeAttendanceStatus(record.status);
    if (normalized in stats) {
      stats[normalized] += 1;
    }
  });

  return stats;
}

module.exports = {
  normalizeAttendanceStatus,
  resolveAttendanceStatus,
  getDistance,
  resolveGeofenceStatus,
  calculateStats,
};
