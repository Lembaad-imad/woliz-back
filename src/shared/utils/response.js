import { ERROR_DEFINITIONS } from '../constants/errorCodes.js';


export function sendSuccess(reply, data = null, message = 'Succès', statusCode = 200, meta = null) {
  const payload = { success: true, message, data };
  if (meta) payload.meta = meta;
  return reply.code(statusCode).send(payload);
}


export class AppError extends Error {
  constructor(code, { customMessage, statusCode, details } = {}) {
    const definition = ERROR_DEFINITIONS[code] || ERROR_DEFINITIONS.INTERNAL_SERVER_ERROR;
    super(customMessage || definition.message);
    this.name = 'AppError';
    this.code = ERROR_DEFINITIONS[code] ? code : 'INTERNAL_SERVER_ERROR';
    this.statusCode = statusCode || definition.statusCode;
    this.details = details || null;
  }
}

export function createAppError(code, options) {
  return new AppError(code, options);
}
