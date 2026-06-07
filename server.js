require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Frontend folder

// Database Connection
mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ MongoDB connected successfully!'))
    .catch((err) => console.error('❌ MongoDB connection error:', err));

// Routes Configuration
const authRoutes = require('./routes/auth');
const noteRoutes = require('./routes/notes');

app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);

// Base route test
app.get('/', (req, res) => {
    res.send('Mini Note API is running...');
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Mini Note Server running at http://localhost:${PORT}`);
});
