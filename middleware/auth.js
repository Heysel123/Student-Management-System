// Simple authentication: client must send  Authorization: Bearer secret123
const auth = (req, res, next) => {
  const header = req.headers['authorization'];

  if (!header || header !== 'Bearer secret123') {
    return res.status(401).json({ message: 'Unauthorized: missing or invalid token' });
  }

  // Pretend the token belongs to a user; the role comes from the x-role header
  req.user = { role: req.headers['x-role'] || 'user' };
  next();
};

module.exports = auth;
