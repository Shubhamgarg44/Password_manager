const Password = require('../models/Password')
const crypto = require('crypto')

// Encryption setup
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || '12345678901234567890123456789012' // must be 32 chars
const IV_LENGTH = 16

function encrypt(text) {
  let iv = crypto.randomBytes(IV_LENGTH)
  let cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv)
  let encrypted = cipher.update(text)
  encrypted = Buffer.concat([encrypted, cipher.final()])
  return iv.toString('hex') + ':' + encrypted.toString('hex')
}

function decrypt(text) {
  let parts = text.split(':')
  let iv = Buffer.from(parts.shift(), 'hex')
  let encryptedText = Buffer.from(parts.join(':'), 'hex')
  let decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv)
  let decrypted = decipher.update(encryptedText)
  decrypted = Buffer.concat([decrypted, decipher.final()])
  return decrypted.toString()
}

// ✅ Get all passwords for logged-in user
const getPasswords = async (req, res) => {
  try {
    const passwords = await Password.find({ user: req.user._id })
    res.json(passwords.map(p => ({
      ...p._doc,
      password: decrypt(p.password)   // decrypt before sending
    })))
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch passwords" })
  }
}

// ✅ Save password (encrypted)
const savePassword = async (req, res) => {
  try {
    const { website, username, password } = req.body
    const encryptedPass = encrypt(password)
    const newPassword = new Password({ 
      website, 
      username, 
      password: encryptedPass, 
      user: req.user._id 
    })
    await newPassword.save()
    res.json({ success: true, password: newPassword })
  } catch (error) {
    res.status(500).json({ error: "Failed to save password" })
  }
}

// ✅ Delete password
const deletePassword = async (req, res) => {
  try {
    const { id } = req.body
    await Password.findOneAndDelete({ _id: id, user: req.user._id })
    res.json({ success: true })
  } catch (error) {
    res.status(500).json({ error: "Failed to delete password" })
  }
}

// Search passwords by website
const searchPasswords = async (req, res) => {
    try {
      const { website } = req.params
      const passwords = await Password.find({
        website: new RegExp(website, 'i'),
        user: req.user._id
      })
  
      res.json(passwords.map(p => ({
        ...p._doc,
        password: decrypt(p.password)  // 👈 decrypt here safely
      })))
    } catch (error) {
      res.status(500).json({ error: "Failed to search passwords" })
    }
  }
  
  module.exports = { getPasswords, savePassword, deletePassword, searchPasswords }
  
