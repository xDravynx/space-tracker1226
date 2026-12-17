const path = require('path')
const express = require('express')
const methodOverride = require('method-override')
const multer = require('multer')

const app = express()
const db = require('./models')
const routers = require('./routers/index.js')

// View engine
app.set('views', path.join(__dirname, 'views'))
app.set('view engine', 'twig')
app.set('twig options', { allow_async: true, strict_variables: false })

// Static files (CSS, placeholder image, uploads)
app.use(express.static(path.join(__dirname, 'public')))

// Body parsers: JSON bodies and HTML form posts
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Lets HTML forms send PUT/DELETE via ?_method=PUT
app.use(methodOverride('_method'))

// Home page
app.get('/', (req, res) => {
  res.format({
    html: () => res.render('home'),
    json: () => res.status(200).json({ message: 'Welcome to Star Tracker Library and shared' }),
    default: () => res.status(200).send('Welcome to Star Tracker Library and shared'),
  })
})

// RESTful routers
app.use('/planets',  routers.planet)
app.use('/stars',    routers.star)
app.use('/galaxies', routers.galaxy)

// 404 for anything unmatched (must come after the routers)
app.use((req, res) => {
  res.format({
    html: () => res.status(404).render('404', { message: 'Page not found' }),
    json: () => res.status(404).json({ error: 'Not found' }),
    default: () => res.status(404).send('Not found'),
  })
})

// Error handler (must come last)
app.use((err, req, res, next) => {
  let status = 500
  let messages = ['Internal server error']

  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    status = 400
    messages = err.errors.map((e) => e.message)
  } else if (err.name === 'SequelizeForeignKeyConstraintError') {
    status = 400
    messages = ['Invalid reference (check galaxyId)']
  } else if (err instanceof multer.MulterError) {
    status = 400
    messages = [err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller' : err.message]
  } else if (err.status) {
    status = err.status
    messages = [err.message]
  } else {
    console.error(err)
  }

  res.format({
    html: () => res.status(status).render('404', { message: messages.join(', ') }),
    json: () => res.status(status).json({ error: messages }),
    default: () => res.status(status).send(messages.join(', ')),
  })
})

const PORT = process.env.PORT || 8080

db.sequelize.authenticate()
  .then(() => {
    console.log('Database connected')
    app.listen(PORT, () => console.log(`Star Tracker on :${PORT}`))
  })
  .catch((err) => {
    console.error('Unable to connect to the database:', err.message)
    process.exit(1)
  })