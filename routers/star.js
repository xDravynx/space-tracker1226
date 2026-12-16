// routers/star.js
const express = require('express')
const router = express.Router()
const star = require('../controllers/star')

router.get('/',       star.index)
router.get('/:id',    star.show)
router.post('/',      star.create)
router.put('/:id',    star.update)
router.delete('/:id', star.remove)

// Many-to-many link/unlink
router.post('/:starId/planets/:planetId',   star.addPlanet)
router.delete('/:starId/planets/:planetId', star.removePlanet)

module.exports = router