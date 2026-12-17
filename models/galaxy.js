// models/galaxy.js
module.exports = (sequelize, DataTypes) => {
  const Galaxy = sequelize.define('Galaxy', {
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

  Galaxy.associate = (models) => {
    Galaxy.hasMany(models.Star, { foreignKey: 'galaxyId', onDelete: 'CASCADE' });
  };
  return Galaxy;
};