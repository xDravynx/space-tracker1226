// controllers/planet.js
const db = require('../models')

const index = async (req, res, next) => {
  try {
    res.status(200).json(await db.Planet.findAll({ include: [db.Star] }))
  } catch (e) { next(e) }
}

const show = async (req, res, next) => {
  try {
    const planet = await db.Planet.findByPk(req.params.id, { include: [db.Star] })
    if (!planet) return res.status(404).json({ error: 'Planet not found' })
    res.status(200).json(planet)
  } catch (e) { next(e) }
}

const create = async (req, res, next) => {
  try {
    const { name, size, description, imageUrl } = req.body
    const planet = await db.Planet.create({ name, size, description, imageUrl })
    res.status(201).json(planet)
  } catch (e) { next(e) }
}

const update = async (req, res, next) => {
  try {
    const planet = await db.Planet.findByPk(req.params.id)
    if (!planet) return res.status(404).json({ error: 'Planet not found' })
    const { name, size, description, imageUrl } = req.body
    await planet.update({ name, size, description, imageUrl })
    res.status(200).json(planet)
  } catch (e) { next(e) }
}

const remove = async (req, res, next) => {
  try {
    const planet = await db.Planet.findByPk(req.params.id)
    if (!planet) return res.status(404).json({ error: 'Planet not found' })
    await planet.destroy()
    res.status(204).end()
  } catch (e) { next(e) }
}

module.exports = { index, show, create, update, remove }