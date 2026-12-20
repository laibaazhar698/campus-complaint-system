require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campus_complaints');
  const email = (process.env.ADMIN_EMAIL || 'admin@campus.local').toLowerCase();
  if (await User.findOne({ email })) console.log('Admin already exists:', email);
  else {
    await User.create({ name: 'Administrator', email, role: 'admin',
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10) });
    console.log('Admin created:', email);
  }
  await mongoose.disconnect();
})();
