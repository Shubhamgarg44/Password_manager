const express = require('express')
const { getPasswords, savePassword, deletePassword, searchPasswords } = require('../controllers/passwordController')
const { protect } = require('../middleware/authMiddleware')
const router = express.Router()

// Main CRUD
router.get('/', protect, getPasswords)
router.post('/', protect, savePassword)
router.delete('/', protect, deletePassword)

// Search route handled in controller
router.get('/search/:website', protect, searchPasswords)

module.exports = router
