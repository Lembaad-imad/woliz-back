'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('product_variants', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      product_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'products', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      sku: { type: Sequelize.STRING(100), allowNull: false, unique: true },
      price: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      cost_price: { type: Sequelize.DECIMAL(12, 2), allowNull: true },
      size: { type: Sequelize.STRING(100), allowNull: true },
      packaging: { type: Sequelize.STRING(100), allowNull: true },
      stock: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      min_stock: { type: Sequelize.INTEGER, allowNull: true },
      max_stock: { type: Sequelize.INTEGER, allowNull: true },
      valid_from: { type: Sequelize.DATEONLY, allowNull: false },
      valid_until: { type: Sequelize.DATEONLY, allowNull: true },
      metadata: { type: Sequelize.JSONB, allowNull: true },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      // ENUM applicatif: active, scheduled, expired, archived
      status: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'active' },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      updated_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addIndex('product_variants', ['sku'], { unique: true, name: 'product_variants_sku_unique' });
    await queryInterface.addIndex('product_variants', ['product_id']);
    await queryInterface.addIndex('product_variants', ['product_id', 'is_active'], { name: 'product_variants_product_active' });
    await queryInterface.addIndex('product_variants', ['status']);

    await queryInterface.sequelize.query(
      "SELECT setval(pg_get_serial_sequence('product_variants', 'id'), 1000, false)",
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('product_variants');
  },
};
