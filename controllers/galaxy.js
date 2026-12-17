const db = require('../models')
const crud = require('./crud')

module.exports = crud({ Model: db.Galaxy, label: 'Galaxy', path: 'galaxies', include: [db.Star] })