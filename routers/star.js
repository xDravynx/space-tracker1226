const express = require('express')
const router = express.Router()
const star = require('../controllers/star')
const { upload } = require('../middleware/upload')

router.get('/',          star.index)
router.get('/new',       star.newForm)    // must come before /:id
router.get('/:id',       star.show)
router.get('/:id/edit',  star.editForm)
router.post('/',         upload.single('image'), star.create)
router.put('/:id',       upload.single('image'), star.update)
router.delete('/:id',    star.remove)

// Many-to-many link/unlink
router.post('/:starId/planets',            star.addPlanet)   // HTML form: planetId in body
router.post('/:starId/planets/:planetId',  star.addPlanet)   // API: planetId in URL
router.delete('/:starId/planets/:planetId', star.removePlanet)

module.exports = router