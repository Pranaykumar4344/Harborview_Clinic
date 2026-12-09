const mongoose = require('mongoose');

module.exports = mongoose.model('Doctor', new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  specialty: { type: String, required: true, trim: true },
  years:     { type: Number, default: 0 },
  hours:     { type: [Number], required: true }              // [startHour, endHour]
}, { timestamps: true }));
