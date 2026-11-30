require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const { errorHandler } = require('./middleware/error');
const { ensureSeed } = require('./seed-data');
const { connectDatabase, disconnectDatabase } = require('./db');

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/items', require('./routes/items'));
app.use('/api/claims', require('./routes/claims'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found' }));

app.use(express.static(path.join(__dirname, 'public')));
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
connectDatabase()
  .then(async () => {
    console.log('MongoDB connected');
    await ensureSeed();
    app.listen(PORT, '0.0.0.0', () => console.log('Server running on http://localhost:' + PORT));
  })
  .catch(err => { console.error('MongoDB connection failed:', err.message); process.exit(1); });
