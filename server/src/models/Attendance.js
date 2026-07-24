
const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    punchInTime: { type: Date, required: true },
    punchOutTime: { type: Date },
    selfie: { type: String }, // Storing image as base64 string
    location: {
      latitude: { type: Number },
      longitude: { type: Number },
    },
    workingHours: { type: Number, default: 0 },
    status: { type: String, enum: ['completed', 'incomplete', 'pending'], default: 'pending' },
    verificationStatus: { type: String, enum: ['pending', 'valid', 'invalid'], default: 'pending' },
    geofenceStatus: { type: String, enum: ['inside', 'outside', 'unknown'], default: 'unknown' },
    remarks: { type: String, default: '' },
    overtimeRequested: { type: Boolean, default: false },
    overtimeStatus: { type: String, enum: ['pending', 'approved', 'rejected', 'none'], default: 'none' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Attendance', attendanceSchema);
