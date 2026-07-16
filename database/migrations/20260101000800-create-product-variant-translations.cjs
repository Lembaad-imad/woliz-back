'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('product_variant_translations', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      variant_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'product_variants', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      // ENUM applicatif: en, fr, ar, ar-ma
      locale: { type: Sequelize.STRING(5), allowNull: false },
      name: { type: Sequelize.STRING(255), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      packaging_label: { type: Sequelize.STRING(255), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
    });

    await queryInterface.addIndex('product_variant_translations', ['variant_id', 'locale'], {
      unique: true,
      name: 'product_variant_translations_variant_locale_unique',
    });

    await queryInterface.sequelize.query(
      "SELECT setval(pg_get_serial_sequence('product_variant_translations', 'id'), 1000, false)",
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('product_variant_translations');
  },
};
