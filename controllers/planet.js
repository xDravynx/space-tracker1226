const db = require('../models')
const crud = require('./crud')

module.exports = crud({ Model: db.Planet, label: 'Planet', path: 'planets', include: [db.Star] })