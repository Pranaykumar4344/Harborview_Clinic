const router = require('express').Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

/* Numbers for the dashboard cards */
router.get('/stats', protect, adminOnly, async (req, res) => {
  const count = status => Appointment.countDocuments({ status });
  const [doctors, patients, confirmed, completed, expired, cancelled] = await Promise.all([
    Doctor.countDocuments(), User.countDocuments({ role: 'user' }),
    count('confirmed'), count('completed'), count('expired'), count('cancelled')
  ]);
  res.json({ doctors, patients, confirmed, completed, expired, cancelled });
});

module.exports = router;
