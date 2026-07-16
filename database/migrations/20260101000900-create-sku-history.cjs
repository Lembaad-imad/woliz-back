'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('sku_history', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      product_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'products', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      variant_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'product_variants', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      sku: { type: Sequelize.STRING(100), allowNull: false },
      // ENUM applicatif: creation, price_change, size_change, packaging_change,
      // reactivation, expiration, bulk_import, manual_update, scheduled_activation
      change_type: { type: Sequelize.STRING(30), allowNull: false },
      change_data: { type: Sequelize.JSONB, allowNull: true },
      changed_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      // ENUM applicatif: manual, bulk_import, scheduled_job, api, brand_portal
      change_source: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'manual' },
      changed_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
    });

    await queryInterface.addIndex('sku_history', ['product_id']);
    await queryInterface.addIndex('sku_history', ['variant_id']);
    await queryInterface.addIndex('sku_history', ['sku']);
    await queryInterface.addIndex('sku_history', ['changed_at']);

    await queryInterface.sequelize.query(
      "SELECT setval(pg_get_serial_sequence('sku_history', 'id'), 1000, false)",
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('sku_history');
  },
};
