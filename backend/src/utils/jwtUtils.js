const jwt = require('jsonwebtoken');

// Tokens generate karne ke liye (Used in AuthService)
const generateTokens = (userId, email, role) => {
  const secret = process.env.JWT_SECRET || 'your_super_secret_key';
  
  const accessToken = jwt.sign(
    { id: userId, email, role },
    secret,
    { expiresIn: '1h' }
  );

  const refreshToken = jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET || 'your_refresh_secret_key',
    { expiresIn: '7d' }
  );

  return { accessToken, refreshToken };
};

// Token verify karne ke liye (Used in Auth Middleware)
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'your_super_secret_key');
  } catch (error) {
    return null;
  }
};

module.exports = { generateTokens, verifyToken };