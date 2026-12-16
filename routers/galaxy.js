// routers/galaxy.js
const express = require('express')
const router = express.Router()
const galaxy = require('../controllers/galaxy')

router.get('/',       galaxy.index)
router.get('/:id',    galaxy.show)
router.post('/',      galaxy.create)
router.put('/:id',    galaxy.update)
router.delete('/:id', galaxy.remove)

module.exports = router