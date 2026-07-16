import { Sequelize, DataTypes } from 'sequelize';
import configFile from '../../database/config/config.cjs';

import authModel from '../modules/auth/models/auth.model.js';
import activityLogModel from '../modules/activityLog/models/activityLog.model.js';
import productModel from '../modules/product/models/product.model.js';
import productTranslationModel from '../modules/product/models/productTranslation.model.js';
import productVariantModel from '../modules/product/models/productVariant.model.js';
import productVariantTranslationModel from '../modules/product/models/productVariantTranslation.model.js';
import skuHistoryModel from '../modules/product/models/skuHistory.model.js';
import partenaireModel from '../modules/partenaire/models/partenaire.model.js';
import villeModel from '../modules/partenaire/models/ville.model.js';
import zoneModel from '../modules/partenaire/models/zone.model.js';

const env = process.env.NODE_ENV || 'development';
const config = configFile[env];

export function buildDb() {
  const sequelize = config.use_env_variable
    ? new Sequelize(process.env[config.use_env_variable], config)
    : new Sequelize(config.database, config.username, config.password, config);

  const db = {};

  const modelFactories = [
    authModel,
    activityLogModel,
    productModel,
    productTranslationModel,
    productVariantModel,
    productVariantTranslationModel,
    skuHistoryModel,
    partenaireModel,
    villeModel,
    zoneModel,
  ];

  for (const factory of modelFactories) {
    const model = factory(sequelize, DataTypes);
    db[model.name] = model;
  }

  for (const modelName of Object.keys(db)) {
    if (typeof db[modelName].associate === 'function') {
      db[modelName].associate(db);
    }
  }

  db.sequelize = sequelize;
  db.Sequelize = Sequelize;

  return db;
}

const db = buildDb();

export default db;