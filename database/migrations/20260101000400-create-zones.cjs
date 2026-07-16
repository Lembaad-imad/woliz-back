'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('zones', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      ville_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'villes', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      name: { type: Sequelize.STRING(150), allowNull: false },
      endpoint: { type: Sequelize.STRING(255), allowNull: true },
      status: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'actif' },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addIndex('zones', ['ville_id']);
    await queryInterface.addIndex('zones', ['ville_id', 'name'], { unique: true, name: 'zones_ville_name_unique' });

    await queryInterface.sequelize.query(
      "SELECT setval(pg_get_serial_sequence('zones', 'id'), 1000, false)",
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('zones');
  },
};
