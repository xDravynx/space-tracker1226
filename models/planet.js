// models/planet.js
module.exports = (sequelize, DataTypes) => {
const Planet = sequelize.define('Planet', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { notEmpty: { msg: 'Name is required' } },
  },
  size: {
    type: DataTypes.INTEGER,
    validate: { isInt: { msg: 'Size must be a whole number' }, min: { args: [0], msg: 'Size cannot be negative' } },
  },
  description: DataTypes.TEXT,
  imageUrl: DataTypes.STRING,
});

Planet.associate = (models) => {
  Planet.belongsToMany(models.Star, {
    through: models.StarsPlanets, foreignKey: 'planetId', otherKey: 'starId',
  });
};
return Planet;
};