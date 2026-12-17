const db = require('../models')
const { removeUpload } = require('../middleware/upload')

// Order matters in res.format: with no Accept header (curl, existing API clients, tests)
// the FIRST key wins, so json goes first. Browsers send text/html and still get html.
const notFound = (res, message = 'Star not found') =>
  res.format({
    json: () => res.status(404).json({ error: message }),
    html: () => res.status(404).render('404', { message }),
  })

const dropNewUpload = (req) => {
  if (req.file) removeUpload(`/uploads/${req.file.filename}`)
}

// Whitelist body fields, normalise blanks from HTML forms, apply uploaded image
const pickData = (req) => {
  const body = req.body || {}
  const data = {
    name: body.name,
    size: body.size,
    description: body.description,
    imageUrl: body.imageUrl,
    galaxyId: body.galaxyId,
  }
  if (data.galaxyId === '') data.galaxyId = null
  if (data.size === '') data.size = null
  if (req.file) data.imageUrl = `/uploads/${req.file.filename}`
  return Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined))
}

// Validation errors: JSON gets 400 + messages, HTML re-renders the form with input kept
const handleSaveError = async (e, req, res, next, item) => {
  dropNewUpload(req)
  if (e.name !== 'SequelizeValidationError' && e.name !== 'SequelizeUniqueConstraintError') {
    return next(e)
  }
  const errors = e.errors.map((x) => x.message)
  try {
    const galaxies = await db.Galaxy.findAll()
    res.format({
      json: () => res.status(400).json({ error: errors }),
      html: () => res.status(400).render('stars/form', { item, galaxies, errors }),
    })
  } catch (err) { next(err) }
}

const index = async (req, res, next) => {
  try {
    const stars = await db.Star.findAll({ include: [db.Galaxy, db.Planet] })
    res.format({
      json: () => res.status(200).json(stars),
      html: () => res.render('stars/index', { items: stars }),
    })
  } catch (e) { next(e) }
}

const newForm = async (req, res, next) => {
  try {
    res.render('stars/form', { item: {}, galaxies: await db.Galaxy.findAll() })
  } catch (e) { next(e) }
}

const editForm = async (req, res, next) => {
  try {
    const star = await db.Star.findByPk(req.params.id)
    if (!star) return notFound(res)
    res.render('stars/form', { item: star, galaxies: await db.Galaxy.findAll() })
  } catch (e) { next(e) }
}

const show = async (req, res, next) => {
  try {
    const star = await db.Star.findByPk(req.params.id, { include: [db.Galaxy, db.Planet] })
    if (!star) return notFound(res)

    // Only the HTML view needs the list of planets that can still be linked
    let availablePlanets = []
    if (req.accepts(['json', 'html']) === 'html') {
      const linked = new Set(star.Planets.map((p) => p.id))
      availablePlanets = (await db.Planet.findAll()).filter((p) => !linked.has(p.id))
    }

    res.format({
      json: () => res.status(200).json(star),
      html: () => res.render('stars/show', { item: star, availablePlanets }),
    })
  } catch (e) { next(e) }
}

const create = async (req, res, next) => {
  const data = pickData(req)
  try {
    const star = await db.Star.create(data)
    res.format({
      json: () => res.status(201).location(`/stars/${star.id}`).json(star),
      html: () => res.redirect(303, `/stars/${star.id}`),
    })
  } catch (e) { handleSaveError(e, req, res, next, data) }
}

const update = async (req, res, next) => {
  let data
  try {
    const star = await db.Star.findByPk(req.params.id)
    if (!star) { dropNewUpload(req); return notFound(res) }

    data = pickData(req)
    const oldImage = star.imageUrl
    await star.update(data)

    // Remove the previous uploaded file if the image was replaced
    if (data.imageUrl !== undefined && data.imageUrl !== oldImage) removeUpload(oldImage)

    res.format({
      json: () => res.status(200).json(star),
      html: () => res.redirect(303, `/stars/${star.id}`),
    })
  } catch (e) {
    handleSaveError(e, req, res, next, { ...data, id: req.params.id })
  }
}

const remove = async (req, res, next) => {
  try {
    const star = await db.Star.findByPk(req.params.id)
    if (!star) return notFound(res)
    await star.destroy()
    removeUpload(star.imageUrl)
    res.format({
      json: () => res.status(204).end(),
      html: () => res.redirect(303, '/stars'),
    })
  } catch (e) { next(e) }
}

// Link a planet to a star. planetId comes from the URL (API) or the form body (HTML select)
const addPlanet = async (req, res, next) => {
  try {
    const planetId = req.params.planetId || (req.body && req.body.planetId)
    const star = await db.Star.findByPk(req.params.starId)
    const planet = planetId ? await db.Planet.findByPk(planetId) : null
    if (!star || !planet) return notFound(res, 'Star or planet not found')
    await star.addPlanet(planet)
    res.format({
      json: async () => res.status(201).json(await db.Star.findByPk(star.id, { include: [db.Planet] })),
      html: () => res.redirect(303, `/stars/${star.id}`),
    })
  } catch (e) { next(e) }
}

// Unlink a planet from a star
const removePlanet = async (req, res, next) => {
  try {
    const star = await db.Star.findByPk(req.params.starId)
    const planet = await db.Planet.findByPk(req.params.planetId)
    if (!star || !planet) return notFound(res, 'Star or planet not found')
    await star.removePlanet(planet)
    res.format({
      json: () => res.status(204).end(),
      html: () => res.redirect(303, `/stars/${star.id}`),
    })
  } catch (e) { next(e) }
}

module.exports = { index, newForm, editForm, show, create, update, remove, addPlanet, removePlanet }