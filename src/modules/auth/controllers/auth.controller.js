import bcrypt from 'bcrypt';
import { sendSuccess, createAppError } from '../../../shared/utils/response.js';
import { logActivity } from '../../../shared/services/logActivity.service.js';
import { BCRYPT_SALT_ROUNDS, AUTH_MESSAGES } from '../constants/auth.constants.js';
import { signRefreshToken } from '../services/auth.service.js';

export const register = async (req, reply) => {
  const db = req.server.db;
  const { name, email, password } = req.body;

  const existing = await db.User.findOne({ where: { email } });
  if (existing) {
    throw createAppError('DUPLICATE_ENTRY', { customMessage: AUTH_MESSAGES.EMAIL_TAKEN });
  }

  const t = await db.sequelize.transaction();
  try {
    const hashed = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const user = await db.User.create({ name, email, password: hashed }, { transaction: t });

    await logActivity(
      req,
      { action: 'create', entity: 'user', entityId: user.id, description: 'Création de compte' },
      t,
    );

    await t.commit();
    return sendSuccess(reply, { user }, AUTH_MESSAGES.REGISTER_SUCCESS, 201);
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

export const login = async (req, reply) => {
  const db = req.server.db;
  const { email, password } = req.body;

  const rawUser = await db.User.findOne({ where: { email } });

  if (!rawUser) {
    throw createAppError('INVALID_CREDENTIALS', { customMessage: AUTH_MESSAGES.INVALID_CREDENTIALS });
  }

  const match = await bcrypt.compare(password, rawUser.password);
  if (!match) {
    throw createAppError('INVALID_CREDENTIALS', { customMessage: AUTH_MESSAGES.INVALID_CREDENTIALS });
  }

  const accessToken = await reply.jwtSign({ id: rawUser.id, email: rawUser.email });
  const refreshToken = signRefreshToken(rawUser);

  await logActivity(req, { action: 'login', entity: 'user', entityId: rawUser.id, description: 'Connexion' });

  reply.setCookie?.('refreshToken', refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/api',
  });

  return sendSuccess(reply, { accessToken, refreshToken, user: rawUser }, AUTH_MESSAGES.LOGIN_SUCCESS, 200);
};
export default {
    register,
    login
}