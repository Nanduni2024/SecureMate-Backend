const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const passport = require('passport');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});
app.use('/uploads', express.static('uploads'));

// Passport init
app.use(passport.initialize());
require('./config/passport')(passport);

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

// Routes
app.get('/', (req, res) => {
  res.send('SecureMate Backend is running');
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/scans', require('./routes/scans'));
app.use('/api/logs', require('./routes/logs'));
app.use('/api/vault', require('./routes/vault'));
app.use('/api/chat', require('./routes/chat'));

app.listen(PORT, '0.0.0.0', () =>
  console.log(`Server running on port ${PORT} (bound to 0.0.0.0)`)
);
