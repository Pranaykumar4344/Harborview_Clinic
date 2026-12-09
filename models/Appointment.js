const mongoose = require('mongoose');

module.exports = mongoose.model('Appointment', new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctor:       { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  doctorName:   { type: String, required: true },            // kept so history survives if a doctor is removed
  patientName:  { type: String, required: true },
  patientEmail: { type: String, required: true },
  patientPhone: { type: String, default: '' },
  date:         { type: String, required: true },            // YYYY-MM-DD
  time:         { type: String, required: true },            // H:MM
  status:       { type: String, enum: ['confirmed', 'completed', 'expired', 'cancelled'], default: 'confirmed' }
}, { timestamps: true }));
