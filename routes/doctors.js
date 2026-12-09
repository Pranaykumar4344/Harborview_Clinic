const router = require('express').Router();
const Doctor = require('../models/Doctor');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', async (req, res) => {
  res.json(await Doctor.find().sort('name'));
});

router.post('/', protect, adminOnly, async (req, res) => {
  const { name, specialty, years, from, to } = req.body;
  if (!name || !specialty || !(Number(to) > Number(from)))
    return res.status(400).json({ error: 'Enter a name, a specialty, and a valid time range.' });

  const doctor = await Doctor.create({ name, specialty, years: Number(years) || 0, hours: [Number(from), Number(to)] });
  res.json(doctor);
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  await Doctor.findByIdAndDelete(req.params.id);   // appointments stay on record
  res.json({ ok: true });
});

module.exports = router;
