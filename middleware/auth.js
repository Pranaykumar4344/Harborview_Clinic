/* Login state lives in the session (stored in Atlas). */

exports.login = (req, user) => { req.session.user = { id: user._id.toString(), role: user.role }; };

exports.logout = (req, res) => req.session.destroy(() => {
  res.clearCookie('connect.sid');
  res.json({ ok: true });
});

/* Requires a logged-in user. Adds req.user = { id, role }. */
exports.protect = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ error: 'Please log in' });
  req.user = req.session.user;
  next();
};

exports.adminOnly = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Admins only' });
