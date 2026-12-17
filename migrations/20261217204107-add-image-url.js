'use strict';

const tables = ['Galaxies', 'Stars', 'Planets'];

module.exports = {
  async up(queryInterface, Sequelize) {
    for (const table of tables) {
      const columns = await queryInterface.describeTable(table);
      if (!columns.imageUrl) {
        await queryInterface.addColumn(table, 'imageUrl', {
          type: Sequelize.STRING,
          allowNull: true,
        });
      }
    }
  },

  async down(queryInterface) {
    for (const table of tables) {
      const columns = await queryInterface.describeTable(table);
      if (columns.imageUrl) {
        await queryInterface.removeColumn(table, 'imageUrl');
      }
    }
  },
};