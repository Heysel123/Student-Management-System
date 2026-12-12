// Role-based access: role('admin') only lets admins through
const role = (requiredRole) => {
  return (req, res, next) => {
    if (!req.user || req.user.role !== requiredRole) {
      return res.status(403).json({ message: `Forbidden: ${requiredRole} role required` });
    }
    next();
  };
};

module.exports = role;
