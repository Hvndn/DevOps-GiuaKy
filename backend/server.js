const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/devopsdb';
mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Schema & Model
const DataSchema = new mongoose.Schema({
    content: String,
    timestamp: { type: Date, default: Date.now }
});
const DataModel = mongoose.model('Data', DataSchema);

// API Routes
// 1. Health Check
app.get('/health', (req, res) => {
    res.json({ status: "ok" });
});

// 2. GET Data
app.get('/api/data', async (req, res) => {
    try {
        const data = await DataModel.find().sort({ timestamp: -1 });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. POST Data
app.post('/api/data', async (req, res) => {
    try {
        const newData = new DataModel({ content: req.body.content });
        await newData.save();
        res.status(201).json(newData);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server ${process.env.APP_NAME} is running on port ${PORT}`);
});
