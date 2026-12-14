'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */
   await queryInterface.createTable("tasks", {
     id: {
       type: Sequelize.UUID,
       primaryKey: true,
     },
     title: {
       type: Sequelize.STRING,
       allowNull: false,
     },
     description: {
       type: Sequelize.TEXT,
       allowNull: true,
     },
     status: {
       type: Sequelize.ENUM("in-progress", "completed", "cancel"),
       allowNull: false,
       defaultValue: "in-progress",
     },
     dueDate: {
       type: Sequelize.DATEONLY,
       allowNull: false,
     },
     userId: {
       type: Sequelize.UUID,
       allowNull: false,
       references: {
         model: "users",
         key: "id",
       },
     },
     assigneeId: {
       type: Sequelize.UUID,
       allowNull: false,
       references: {
         model: "users",
         key: "id",
       },
     },
     createdAt: {
       type: Sequelize.DATE,
       allowNull: false,
     },
     updatedAt: {
       type: Sequelize.DATE,
       allowNull: false,
     },
   });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable("tasks");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_tasks_status";');
  }
};
