const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_widgetry_key';

function parseBearerToken(authorizationHeader) {
  if (!authorizationHeader) return null;
  const tokenParts = authorizationHeader.split(' ');
  if (tokenParts.length !== 2 || tokenParts[0] !== 'Bearer') return null;
  return tokenParts[1];
}

function verifyJwtFromRequest(req) {
  const token = parseBearerToken(req.header('Authorization'));
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

module.exports = {
  parseBearerToken,
  verifyJwtFromRequest,
};
