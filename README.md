# stock-api

API de gestion de stock partenaires — Fastify 5 + Sequelize 6 + PostgreSQL,
construite conformément au **Guide de Structure Projet Woliz** et à la spec
OpenAPI `Woliz Products API 2.0.0`.

## Stack

- Node.js ESM (`"type": "module"`)
- Fastify 5.9
- Sequelize 6.37 / PostgreSQL 15+
- `@fastify/jwt` pour les access tokens, `jsonwebtoken` pour les refresh
  tokens (secret dédié)
- `@fastify/swagger` + `@fastify/swagger-ui` → documentation sur `/docs`
- Versions figées dans `package.json` (aucun `^` ni `~`)

## Démarrage

```bash
cp .env.example .env      # renseigner DB_*, JWT_*
npm install
npm run migrate           # applique les migrations (voir database/README.md)
npm run dev                # nodemon, http://localhost:3000
```

Swagger UI : `http://localhost:3000/docs`
Health check : `GET http://localhost:3000/api/ping`

## Arborescence

```
stock-api/
├── database/
│   ├── config/config.cjs
│   └── migrations/*.cjs
├── src/
│   ├── models/index.js          # agrège tous les modèles + associations
│   ├── modules/
│   │   ├── auth/                # users, register/login, JWT
│   │   ├── product/              # catalogue temporel produit/variantes/historique
│   │   ├── partenaire/           # partenaires → villes → zones
│   │   └── activityLog/          # modèle du journal d'audit
│   ├── shared/
│   │   ├── constants/errorCodes.js
│   │   ├── middlewares/auth.js   # verifyToken, isAdmin
│   │   ├── services/logActivity.service.js
│   │   └── utils/{response,pagination}.js
│   └── plugins/                  # db, jwt, cors, swagger
├── server.js                     # bootstrap Fastify + error handler central
└── .env.example
```

## Modèle produit temporel

Un `Product` garde une identité stable (SKU, catégorie, image, stock...).
Ses caractéristiques commerciales (prix, taille, packaging, SKU de vente)
vivent dans des `ProductVariant`, chacune valide sur une période
`[validFrom, validUntil]`. Toute création/changement de variante écrit une
ligne dans `sku_history` (`changeType`: creation, price_change,
size_change, packaging_change, reactivation, expiration, bulk_import,
manual_update, scheduled_activation).

- `POST /api/products` — crée le produit + traductions (`ar-ma` obligatoire)
  + sa première variante.
- `PATCH /api/products/:id` — ne touche qu'aux champs stables. Pour un
  changement de prix/taille/packaging → `POST /api/products/:id/variants`.
- `POST /api/products/:id/variants` — réactive une variante identique
  existante ou expire l'active courante et en crée une nouvelle.

## Conventions respectées (Guide Woliz)

- Aucun `DataTypes.ENUM` dans les modèles : colonnes contraintes en
  `STRING`, valeurs documentées dans `constants/*.constants.js`.
- Montants en `DECIMAL(12, 2)`.
- `paranoid: true` sur les entités métier (soft delete).
- Réponses via `sendSuccess()` / erreurs via `createAppError()` uniquement
  — jamais de `reply.send()` direct.
- Toute opération d'écriture multi-étapes est enveloppée dans une
  transaction Sequelize (`try / catch / rollback+throw`).
- Traçabilité via `logActivity()` sur toutes les actions d'écriture.
- Pagination via `getPaginationParams` / `getPaginationMeta`
  (`GET /api/products`).
- Migrations `.cjs` avec `up()`/`down()` fonctionnels, séquences
  d'auto-incrément démarrées à `1000`.

## Authentification

- `POST /api/register`, `POST /api/login` (routes publiques).
- Routes protégées : `preHandler: [verifyToken]`, qui appelle
  `request.jwtVerify()` et lève `UNAUTHORIZED` / `TOKEN_EXPIRED` via
  `createAppError`.
- Les endpoints `partenaires/villes/zones` sont publics dans la spec
  d'origine (`security: []`) et le restent ici.

## Limites connues / suites possibles

- `categoryId` et `brandId` sont stockés comme entiers simples : la spec
  ne fournit pas de schéma `Category`/`Brand` dédié, donc aucune table de
  référence n'a été créée pour rester strictement fidèle à l'OpenAPI fourni.
  À ajouter comme modules séparés si besoin (`src/modules/category`,
  `src/modules/brand`).
- L'activation programmée des variantes (`scheduled_activation`,
  `node-cron`/`bullmq` présents dans les dépendances) n'est pas câblée par
  défaut ; c'est un point d'extension naturel dans `src/plugins/` (job
  planifié qui bascule `status: scheduled → active` quand `validFrom` est
  atteint).
