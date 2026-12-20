require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campus_complaints');
  const loginId = (process.env.ADMIN_ID || 'admin').toUpperCase();
  if (await User.findOne({ loginId })) console.log('Admin already exists:', loginId);
  else {
    await User.create({ name: 'Administrator', loginId, role: 'admin',
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10) });
    console.log('Admin created:', loginId);
  }
  await mongoose.disconnect();
})();
