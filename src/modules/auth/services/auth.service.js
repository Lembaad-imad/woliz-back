import jwt from 'jsonwebtoken';


export function signRefreshToken(user) {
  const secret = process.env.JWT_REFRESH_SECRET || 'change-me-refresh-secret';
  const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
  return jwt.sign({ id: user.id, email: user.email, type: 'refresh' }, secret, { expiresIn });
}

export function verifyRefreshToken(token) {
  const secret = process.env.JWT_REFRESH_SECRET || 'change-me-refresh-secret';
  return jwt.verify(token, secret);
}
