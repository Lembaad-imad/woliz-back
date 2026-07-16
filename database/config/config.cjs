require('dotenv/config');

const common = {
  dialect: 'postgres',
  logging: false,
  define: {
    underscored: true,
    timestamps: true,
  },
};

function fromEnv() {
  if (process.env.DATABASE_URL) {
    return {
      use_env_variable: 'DATABASE_URL',
      ...common,
    };
  }
  return {
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'stock_api_dev',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
    ...common,
  };
}

module.exports = {
  development: fromEnv(),
  test: {
    ...fromEnv(),
    database: process.env.DB_NAME_TEST || 'stock_api_test',
    logging: false,
  },
  production: {
    ...fromEnv(),
    dialectOptions: {
      ssl: process.env.DB_SSL === 'true' ? { require: true, rejectUnauthorized: false } : undefined,
    },
  },
};
