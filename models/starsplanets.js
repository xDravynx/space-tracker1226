// models/starsplanets.js
module.exports = (sequelize, DataTypes) => {
  const StarsPlanets = sequelize.define('StarsPlanets', {
    starId: DataTypes.INTEGER,
    planetId: DataTypes.INTEGER,
  });
  return StarsPlanets;
};