require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 }
}));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/complaints', require('./routes/complaints'));

module.exports = app;

if (require.main === module) {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campus_complaints';
  const port = process.env.PORT || 3000;
  mongoose.connect(uri)
    .then(() => app.listen(port, () => console.log(`Server running at http://localhost:${port}`)))
    .catch(err => { console.error('MongoDB connection failed:', err.message); process.exit(1); });
}
