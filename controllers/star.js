// controllers/star.js
const db = require('../models')

const index = async (req, res, next) => {
  try {
    res.status(200).json(await db.Star.findAll({ include: [db.Galaxy, db.Planet] }))
  } catch (e) { next(e) }
}

const show = async (req, res, next) => {
  try {
    const star = await db.Star.findByPk(req.params.id, { include: [db.Galaxy, db.Planet] })
    if (!star) return res.status(404).json({ error: 'Star not found' })
    res.status(200).json(star)
  } catch (e) { next(e) }
}

const create = async (req, res, next) => {
  try {
    const { name, size, description, imageUrl, galaxyId } = req.body
    const star = await db.Star.create({ name, size, description, imageUrl, galaxyId })
    res.status(201).json(star)
  } catch (e) { next(e) }
}

const update = async (req, res, next) => {
  try {
    const star = await db.Star.findByPk(req.params.id)
    if (!star) return res.status(404).json({ error: 'Star not found' })
    const { name, size, description, imageUrl, galaxyId } = req.body
    await star.update({ name, size, description, imageUrl, galaxyId })
    res.status(200).json(star)
  } catch (e) { next(e) }
}

const remove = async (req, res, next) => {
  try {
    const star = await db.Star.findByPk(req.params.id)
    if (!star) return res.status(404).json({ error: 'Star not found' })
    await star.destroy()
    res.status(204).end()
  } catch (e) { next(e) }
}

// Link a planet to a star (adds a StarsPlanets row)
const addPlanet = async (req, res, next) => {
  try {
    const star = await db.Star.findByPk(req.params.starId)
    const planet = await db.Planet.findByPk(req.params.planetId)
    if (!star || !planet) return res.status(404).json({ error: 'Star or planet not found' })
    await star.addPlanet(planet)
    res.status(201).json(await db.Star.findByPk(star.id, { include: [db.Planet] }))
  } catch (e) { next(e) }
}

// Unlink a planet from a star
const removePlanet = async (req, res, next) => {
  try {
    const star = await db.Star.findByPk(req.params.starId)
    const planet = await db.Planet.findByPk(req.params.planetId)
    if (!star || !planet) return res.status(404).json({ error: 'Star or planet not found' })
    await star.removePlanet(planet)
    res.status(204).end()
  } catch (e) { next(e) }
}

module.exports = { index, show, create, update, remove, addPlanet, removePlanet }