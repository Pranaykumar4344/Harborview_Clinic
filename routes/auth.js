const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { login, logout, protect } = require('../middleware/auth');

const publicUser = u => ({ id: u._id, name: u.name, email: u.email, role: u.role });

router.post('/signup', async (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  if (!name || !email || !password) return res.status(400).json({ error: 'Fill in all fields.' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  if (await User.findOne({ email })) return res.status(400).json({ error: 'That email is already registered. Log in instead.' });

  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  login(req, user);
  res.json(publicUser(user));
});

router.post('/login', async (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(req.body.password || '', user.password)))
    return res.status(400).json({ error: 'Incorrect email or password.' });

  login(req, user);
  res.json(publicUser(user));
});

router.post('/logout', logout);

/* Used by every page to find out who is logged in. */
router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ error: 'Please log in' });
  res.json(publicUser(user));
});

module.exports = router;
