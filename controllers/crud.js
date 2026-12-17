const { removeUpload } = require('../middleware/upload')

module.exports = ({ Model, label, path, include = [] }) => {
  const ctx = { resource: path, label }

  // json first: with no Accept header (curl, API clients) the first key wins
  const notFound = (res) =>
    res.format({
      json: () => res.status(404).json({ error: `${label} not found` }),
      html: () => res.status(404).render('404', { message: `${label} not found` }),
    })

  const dropNewUpload = (req) => {
    if (req.file) removeUpload(`/uploads/${req.file.filename}`)
  }

  const pickData = (req) => {
    const body = req.body || {}
    const data = {
      name: body.name,
      size: body.size,
      description: body.description,
      imageUrl: body.imageUrl,
    }
    if (data.size === '') data.size = null
    if (req.file) data.imageUrl = `/uploads/${req.file.filename}`
    return Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined))
  }

  const handleSaveError = (e, req, res, next, item) => {
    dropNewUpload(req)
    if (e.name !== 'SequelizeValidationError' && e.name !== 'SequelizeUniqueConstraintError') {
      return next(e)
    }
    const errors = e.errors.map((x) => x.message)
    res.format({
      json: () => res.status(400).json({ error: errors }),
      html: () => res.status(400).render('resource/form', { ...ctx, item, errors }),
    })
  }

  const index = async (req, res, next) => {
    try {
      const items = await Model.findAll({ include })
      res.format({
        json: () => res.status(200).json(items),
        html: () => res.render('resource/index', { ...ctx, items }),
      })
    } catch (e) { next(e) }
  }

  const newForm = (req, res) => res.render('resource/form', { ...ctx, item: {} })

  const editForm = async (req, res, next) => {
    try {
      const item = await Model.findByPk(req.params.id)
      if (!item) return notFound(res)
      res.render('resource/form', { ...ctx, item })
    } catch (e) { next(e) }
  }

  const show = async (req, res, next) => {
    try {
      const item = await Model.findByPk(req.params.id, { include })
      if (!item) return notFound(res)
      res.format({
        json: () => res.status(200).json(item),
        html: () => res.render(`${path}/show`, { ...ctx, item }),
      })
    } catch (e) { next(e) }
  }

  const create = async (req, res, next) => {
    const data = pickData(req)
    try {
      const item = await Model.create(data)
      res.format({
        json: () => res.status(201).location(`/${path}/${item.id}`).json(item),
        html: () => res.redirect(303, `/${path}/${item.id}`),
      })
    } catch (e) { handleSaveError(e, req, res, next, data) }
  }

  const update = async (req, res, next) => {
    let data
    try {
      const item = await Model.findByPk(req.params.id)
      if (!item) { dropNewUpload(req); return notFound(res) }

      data = pickData(req)
      const oldImage = item.imageUrl
      await item.update(data)
      if (data.imageUrl !== undefined && data.imageUrl !== oldImage) removeUpload(oldImage)

      res.format({
        json: () => res.status(200).json(item),
        html: () => res.redirect(303, `/${path}/${item.id}`),
      })
    } catch (e) {
      handleSaveError(e, req, res, next, { ...data, id: req.params.id })
    }
  }

  const remove = async (req, res, next) => {
    try {
      const item = await Model.findByPk(req.params.id)
      if (!item) return notFound(res)
      await item.destroy()
      removeUpload(item.imageUrl)
      res.format({
        json: () => res.status(204).end(),
        html: () => res.redirect(303, `/${path}`),
      })
    } catch (e) {
      // e.g. a galaxy that still has stars, if your FK is set to restrict
      if (e.name === 'SequelizeForeignKeyConstraintError') {
        const message = `Cannot delete this ${label.toLowerCase()} while other records still reference it`
        return res.format({
          json: () => res.status(409).json({ error: message }),
          html: () => res.status(409).render('404', { message }),
        })
      }
      next(e)
    }
  }

  return { index, newForm, editForm, show, create, update, remove }
}