const express = require('express')
const router = express.Router()
const planet = require('../controllers/planet')
const { upload } = require('../middleware/upload')

router.get('/',          planet.index)
router.get('/new',       planet.newForm)
router.get('/:id',       planet.show)
router.get('/:id/edit',  planet.editForm)
router.post('/',         upload.single('image'), planet.create)
router.put('/:id',       upload.single('image'), planet.update)
router.delete('/:id',    planet.remove)

module.exports = router