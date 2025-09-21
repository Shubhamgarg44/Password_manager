const mongoose = require('mongoose')

const passwordSchema = new mongoose.Schema({
  website: { type: String, required: [true, "Website is required"] },
  username: { type: String, required: true },
  password: { type: String, required: true }, // 👈 stored in encrypted form
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  }
}, { timestamps: true })

module.exports = mongoose.model('Password', passwordSchema)
