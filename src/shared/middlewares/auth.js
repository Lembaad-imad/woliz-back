import { createAppError } from '../utils/response.js';


export async function verifyToken(req) {
  try {
    await req.jwtVerify();
  } catch (err) {
    if (err?.code === 'FAST_JWT_EXPIRED') {
      throw createAppError('TOKEN_EXPIRED');
    }
    throw createAppError('UNAUTHORIZED', { customMessage: 'Jeton manquant ou invalide.' });
  }
}


export async function isAdmin(req) {
  await verifyToken(req);
  if (req.user?.type && req.user.type !== 'admin') {
    throw createAppError('FORBIDDEN', { customMessage: "Réservé aux administrateurs." });
  }
}
