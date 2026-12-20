const mongoose = require('mongoose');

// loginId = registration number for students (e.g. FA23-BSE-059), admin ID for the administrator
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  loginId: { type: String, required: true, unique: true, uppercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
