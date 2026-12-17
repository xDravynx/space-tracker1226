const path = require('path')
const fs = require('fs')
const multer = require('multer')

const uploadDir = path.join(__dirname, '..', 'public', 'uploads')
fs.mkdirSync(uploadDir, { recursive: true })

const ALLOWED = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  // Keep a real extension so the browser serves the file with the right type
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`
    cb(null, unique + ALLOWED[file.mimetype])
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) =>
    ALLOWED[file.mimetype]
      ? cb(null, true)
      : cb(Object.assign(new Error('Only PNG, JPEG, GIF or WebP images are allowed'), { status: 400 })),
})

// Delete a previously uploaded file. Ignores missing files and non-upload paths
// (e.g. an external imageUrl a JSON client supplied).
const removeUpload = (imagePath) => {
  if (!imagePath || !imagePath.startsWith('/uploads/')) return
  const file = path.join(uploadDir, path.basename(imagePath))
  fs.unlink(file, () => {})
}

module.exports = { upload, removeUpload }