const express = require('express')
const router = express.Router()
const galaxy = require('../controllers/galaxy')
const { upload } = require('../middleware/upload')

router.get('/',          galaxy.index)
router.get('/new',       galaxy.newForm)
router.get('/:id',       galaxy.show)
router.get('/:id/edit',  galaxy.editForm)
router.post('/',         upload.single('image'), galaxy.create)
router.put('/:id',       upload.single('image'), galaxy.update)
router.delete('/:id',    galaxy.remove)

module.exports = router