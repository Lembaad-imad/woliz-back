# Module `auth`

Gère l'inscription, la connexion et l'émission des tokens JWT (access +
refresh) des utilisateurs de la plateforme Woliz.

## Endpoints

| Méthode | Route        | Description                    | Auth |
|---------|--------------|---------------------------------|------|
| POST    | `/register`  | Créer un compte utilisateur     | Non  |
| POST    | `/login`     | Authentifier un utilisateur     | Non  |
| GET     | `/ping`      | Health check                    | Non  |

## Notes

- Les mots de passe sont hashés avec `bcrypt` (10 rounds, voir `constants`).
- L'access token est signé via `@fastify/jwt` (secret `JWT_SECRET`, durée
  `JWT_EXPIRES_IN`, défaut 15 minutes).
- Le refresh token est signé séparément via `jsonwebtoken` (secret
  `JWT_REFRESH_SECRET`, durée `JWT_REFRESH_EXPIRES_IN`, défaut 7 jours).
- `User.toJSON()` retire systématiquement le champ `password` des réponses.
