'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('villes', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      partenaire_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'partenaires', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      name: { type: Sequelize.STRING(150), allowNull: false },
      status: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'actif' },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      deleted_at: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addIndex('villes', ['partenaire_id']);
    await queryInterface.addIndex('villes', ['partenaire_id', 'name'], { unique: true, name: 'villes_partenaire_name_unique' });

    await queryInterface.sequelize.query(
      "SELECT setval(pg_get_serial_sequence('villes', 'id'), 1000, false)",
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('villes');
  },
};
