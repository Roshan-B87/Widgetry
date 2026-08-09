const { parseBearerToken, verifyJwtFromRequest } = require('../utils/authToken');

module.exports = function authMiddleware(req, res, next) {
  const token = parseBearerToken(req.header('Authorization'));
  if (!token) {
    return res
      .status(401)
      .json({ error: 'No authorization token, access denied' });
  }

  const decoded = verifyJwtFromRequest(req);
  if (!decoded) {
    return res.status(401).json({ error: 'Token is not valid' });
  }

  req.user = decoded;
  next();
};

function checkRole(allowedRoles = ['Owner', 'Admin', 'Editor']) {
  return (req, res, next) => {
    const userRole = req.user?.role || 'Owner';
    if (!allowedRoles.includes(userRole)) {
      return res
        .status(403)
        .json({
          error: 'Access denied: insufficient organization role permissions',
        });
    }
    next();
  };
}

module.exports.checkRole = checkRole;
