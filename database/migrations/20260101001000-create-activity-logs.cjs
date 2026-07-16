'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('activity_logs', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      // ENUM applicatif: create, update, delete, login, logout, status_change, custom
      action: { type: Sequelize.STRING(30), allowNull: false },
      entity: { type: Sequelize.STRING(100), allowNull: false },
      entity_id: { type: Sequelize.INTEGER, allowNull: true },
      description: { type: Sequelize.TEXT, allowNull: true },
      metadata: { type: Sequelize.JSONB, allowNull: true },
      ip_address: { type: Sequelize.STRING(64), allowNull: true },
      user_agent: { type: Sequelize.STRING(255), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
    });

    await queryInterface.addIndex('activity_logs', ['user_id']);
    await queryInterface.addIndex('activity_logs', ['entity', 'entity_id']);
    await queryInterface.addIndex('activity_logs', ['action']);

    await queryInterface.sequelize.query(
      "SELECT setval(pg_get_serial_sequence('activity_logs', 'id'), 1000, false)",
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('activity_logs');
  },
};
