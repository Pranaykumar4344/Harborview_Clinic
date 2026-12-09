const router = require('express').Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);

/* Booked times for one doctor on one day (used to grey out slots). */
router.get('/taken', async (req, res) => {
  const filter = { doctor: req.query.doctor, date: req.query.date, status: 'confirmed' };
  if (req.query.exclude) filter._id = { $ne: req.query.exclude };   // when rescheduling, own slot stays free
  const rows = await Appointment.find(filter);
  res.json(rows.map(a => a.time));
});

/* Patient: my appointments */
router.get('/mine', async (req, res) => {
  res.json(await Appointment.find({ user: req.user.id }).sort('date time'));
});

/* Admin: all appointments */
router.get('/', adminOnly, async (req, res) => {
  res.json(await Appointment.find().sort('-createdAt'));
});

/* Patient: book */
router.post('/', async (req, res) => {
  const { doctorId, date, time, phone } = req.body;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !date || !time) return res.status(400).json({ error: 'Pick a doctor, a day and a time.' });

  if (await Appointment.findOne({ doctor: doctorId, date, time, status: 'confirmed' }))
    return res.status(400).json({ error: 'That slot was just taken. Pick another.' });

  const user = await User.findById(req.user.id);
  const appt = await Appointment.create({
    user: user._id, doctor: doctor._id, doctorName: doctor.name,
    patientName: user.name, patientEmail: user.email, patientPhone: phone || '',
    date, time
  });
  res.json(appt);
});

/* Patient: reschedule own confirmed appointment */
router.put('/:id', async (req, res) => {
  const { date, time } = req.body;
  const appt = await Appointment.findOne({ _id: req.params.id, user: req.user.id, status: 'confirmed' });
  if (!appt) return res.status(404).json({ error: 'Appointment not found.' });

  if (await Appointment.findOne({ _id: { $ne: appt._id }, doctor: appt.doctor, date, time, status: 'confirmed' }))
    return res.status(400).json({ error: 'That slot was just taken. Pick another.' });

  appt.date = date;
  appt.time = time;
  await appt.save();
  res.json(appt);
});

/* Change status: patients may only cancel their own, admins may set any status */
router.put('/:id/status', async (req, res) => {
  const { status } = req.body;
  const isAdmin = req.user.role === 'admin';
  if (!['confirmed', 'completed', 'expired', 'cancelled'].includes(status)) return res.status(400).json({ error: 'Invalid status.' });
  if (!isAdmin && status !== 'cancelled') return res.status(403).json({ error: 'Not allowed.' });

  const filter = isAdmin ? { _id: req.params.id } : { _id: req.params.id, user: req.user.id };
  const appt = await Appointment.findOneAndUpdate(filter, { status }, { new: true });
  if (!appt) return res.status(404).json({ error: 'Appointment not found.' });
  res.json(appt);
});

module.exports = router;
