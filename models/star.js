// models/star.js
module.exports = (sequelize, DataTypes) => {
  const Star = sequelize.define('Star', {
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


  Star.associate = (models) => {
    Star.belongsTo(models.Galaxy, { foreignKey: 'galaxyId' });
    Star.belongsToMany(models.Planet, {
      through: models.StarsPlanets, foreignKey: 'starId', otherKey: 'planetId',
    });
  };
  return Star;
};