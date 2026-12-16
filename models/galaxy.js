// models/galaxy.js
module.exports = (sequelize, DataTypes) => {
  const Galaxy = sequelize.define('Galaxy', {
    name: { type: DataTypes.STRING, allowNull: false },
    size: DataTypes.INTEGER,
    description: DataTypes.TEXT,
  });
  Galaxy.associate = (models) => {
    Galaxy.hasMany(models.Star, { foreignKey: 'galaxyId', onDelete: 'CASCADE' });
  };
  return Galaxy;
};