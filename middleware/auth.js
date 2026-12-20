exports.requireLogin = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ error: 'Please log in first.' });
  next();
};

exports.requireRole = role => (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ error: 'Please log in first.' });
  if (req.session.user.role !== role) return res.status(403).json({ error: 'Access denied.' });
  next();
};
