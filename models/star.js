// models/star.js
module.exports = (sequelize, DataTypes) => {
  const Star = sequelize.define('Star', {
    name: { type: DataTypes.STRING, allowNull: false },
    size: DataTypes.INTEGER,
    description: DataTypes.TEXT,
    galaxyId: DataTypes.INTEGER,
  });
  Star.associate = (models) => {
    Star.belongsTo(models.Galaxy, { foreignKey: 'galaxyId' });
    Star.belongsToMany(models.Planet, {
      through: models.StarsPlanets, foreignKey: 'starId', otherKey: 'planetId',
    });
  };
  return Star;
};