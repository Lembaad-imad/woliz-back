'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('products', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      sku: { type: Sequelize.STRING(50), allowNull: false, unique: true },
      barcode: { type: Sequelize.STRING(64), allowNull: true, unique: true },
      unit: { type: Sequelize.INTEGER, allowNull: true },
      price: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      brand_id: { type: Sequelize.INTEGER, allowNull: true },
      category_id: { type: Sequelize.INTEGER, allowNull: false },
      type: { type: Sequelize.STRING(100), allowNull: true },
      image: { type: Sequelize.STRING(500), allowNull: true },
      image_media_id: { type: Sequelize.INTEGER, allowNull: true },
      images: { type: Sequelize.JSONB, allowNull: true },
      stock: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      min_stock: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      status: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      // ENUM applicatif: admin, user_brand
      created_by_type: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'admin' },
      nanostore_id: { type: Sequelize.INTEGER, allowNull: true },
      zone_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'zones', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addIndex('products', ['sku'], { unique: true, name: 'products_sku_unique' });
    await queryInterface.addIndex('products', ['barcode'], { unique: true, name: 'products_barcode_unique' });
    await queryInterface.addIndex('products', ['nanostore_id']);
    await queryInterface.addIndex('products', ['zone_id']);
    await queryInterface.addIndex('products', ['category_id']);
    await queryInterface.addIndex('products', ['brand_id']);
    await queryInterface.addIndex('products', ['created_by']);

    await queryInterface.sequelize.query(
      "SELECT setval(pg_get_serial_sequence('products', 'id'), 1000, false)",
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('products');
  },
};
