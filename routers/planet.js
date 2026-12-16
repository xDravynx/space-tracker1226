// routers/planet.js
const express = require('express')
const router = express.Router()
const planet = require('../controllers/planet')

router.get('/',       planet.index)
router.get('/:id',    planet.show)
router.post('/',      planet.create)
router.put('/:id',    planet.update)
router.delete('/:id', planet.remove)

module.exports = router