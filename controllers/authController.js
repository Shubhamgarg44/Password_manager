const jwt = require('jsonwebtoken')
const User = require('../models/User')

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' })
}

// Signup
const registerUser = async (req, res) => {
  const { username, password } = req.body
  try {
    const userExists = await User.findOne({ username })
    if (userExists) return res.status(400).json({ error: "User already exists" })

    const user = await User.create({ username, password })
    res.json({ 
      _id: user._id, 
      username: user.username, 
      token: generateToken(user._id) 
    })
  } catch (error) {
    res.status(500).json({ error: "Failed to register" })
  }
}

// Login
const authUser = async (req, res) => {
  const { username, password } = req.body
  try {
    const user = await User.findOne({ username })
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        username: user.username,
        token: generateToken(user._id)
      })
    } else {
      res.status(401).json({ error: "Invalid credentials" })
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to login" })
  }
}

module.exports = { registerUser, authUser }
