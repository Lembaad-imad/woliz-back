
export const ERROR_DEFINITIONS = {
  UNAUTHORIZED: { statusCode: 401, message: 'Non autorisé.' },
  INVALID_CREDENTIALS: { statusCode: 401, message: 'Email ou mot de passe incorrect.' },
  TOKEN_EXPIRED: { statusCode: 401, message: 'Le jeton a expiré.' },
  FORBIDDEN: { statusCode: 403, message: 'Accès interdit.' },
  ACCESS_DENIED: { statusCode: 403, message: 'Accès refusé.' },
  VALIDATION_ERROR: { statusCode: 400, message: 'Erreur de validation.' },
  MISSING_FIELDS: { statusCode: 400, message: 'Champs obligatoires manquants.' },
  BAD_REQUEST: { statusCode: 400, message: 'Requête invalide.' },
  NOT_FOUND: { statusCode: 404, message: 'Ressource introuvable.' },
  CONFLICT: { statusCode: 409, message: 'Conflit de données.' },
  DUPLICATE_ENTRY: { statusCode: 409, message: 'Cette entrée existe déjà.' },
  INTERNAL_SERVER_ERROR: { statusCode: 500, message: 'Erreur interne du serveur.' },
  DATABASE_ERROR: { statusCode: 500, message: 'Erreur de base de données.' },
};

export const ERROR_CODES = Object.keys(ERROR_DEFINITIONS);
