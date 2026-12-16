// Load in our Express framework
const express = require('express')

// Create a new Express instance called "app"
const app = express()

// Load in the database (this loads models/index.js)
const db = require('./models')

// Load in our RESTful routers
const routers = require('./routers/index.js')

// Parse JSON request bodies (must come before the routers)
app.use(express.json())

// Home page welcome middleware
app.get('/', (req, res) => {
  res.status(200).send('Welcome to Star Tracker Library and shared')
})

// Register our RESTful routers with our "app"
app.use('/planets',  routers.planet)
app.use('/stars',    routers.star)
app.use('/galaxies', routers.galaxy)

// Error handler (must come after the routers)
app.use((err, req, res, next) => {
  if (err.name === 'SequelizeValidationError')
    return res.status(400).json({ error: err.errors.map((e) => e.message) })
  if (err.name === 'SequelizeForeignKeyConstraintError')
    return res.status(400).json({ error: 'Invalid reference (check galaxyId)' })
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

const PORT = process.env.PORT || 8080

// Confirm the DB connection, then start listening
db.sequelize.authenticate()
  .then(() => {
    console.log('Database connected')
    app.listen(PORT, () => console.log(`Star Tracker API on :${PORT}`))
  })
  .catch((err) => {
    console.error('Unable to connect to the database:', err.message)
    process.exit(1)
  })