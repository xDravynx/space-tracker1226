// controllers/galaxy.js
const db = require('../models')

const index = async (req, res, next) => {
  try {
    res.status(200).json(await db.Galaxy.findAll({ include: [db.Star] }))
  } catch (e) { next(e) }
}

const show = async (req, res, next) => {
  try {
    const galaxy = await db.Galaxy.findByPk(req.params.id, { include: [db.Star] })
    if (!galaxy) return res.status(404).json({ error: 'Galaxy not found' })
    res.status(200).json(galaxy)
  } catch (e) { next(e) }
}

const create = async (req, res, next) => {
  try {
    const { name, size, description, imageUrl } = req.body
    const galaxy = await db.Galaxy.create({ name, size, description, imageUrl })
    res.status(201).json(galaxy)
  } catch (e) { next(e) }
}

const update = async (req, res, next) => {
  try {
    const galaxy = await db.Galaxy.findByPk(req.params.id)
    if (!galaxy) return res.status(404).json({ error: 'Galaxy not found' })
    const { name, size, description, imageUrl } = req.body
    await galaxy.update({ name, size, description, imageUrl })
    res.status(200).json(galaxy)
  } catch (e) { next(e) }
}

const remove = async (req, res, next) => {
  try {
    const galaxy = await db.Galaxy.findByPk(req.params.id)
    if (!galaxy) return res.status(404).json({ error: 'Galaxy not found' })
    await galaxy.destroy()
    res.status(204).end()
  } catch (e) { next(e) }
}

module.exports = { index, show, create, update, remove }