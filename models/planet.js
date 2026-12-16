// models/planet.js
module.exports = (sequelize, DataTypes) => {
  const Planet = sequelize.define('Planet', {
    name: { type: DataTypes.STRING, allowNull: false },
    size: DataTypes.INTEGER,
    description: DataTypes.TEXT,
  });
  Planet.associate = (models) => {
    Planet.belongsToMany(models.Star, {
      through: models.StarsPlanets, foreignKey: 'planetId', otherKey: 'starId',
    });
  };
  return Planet;
};