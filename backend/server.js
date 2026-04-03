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
const mongoURI = process.env.DB_URL || 'mongodb://localhost:27017/devopsdb';
mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 5000 })
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Schema & Model
const TodoSchema = new mongoose.Schema({
    content: { type: String, required: true },
    completed: { type: Boolean, default: false },
    priority: { type: String, enum: ['cao', 'trung-binh', 'thấp'], default: 'trung-binh' },
    timestamp: { type: Date, default: Date.now }
});
const TodoModel = mongoose.model('Todo', TodoSchema);

// API Routes
// 1. Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: "ok" });
});

// 2. GET All Todos
app.get('/api/todos', async (req, res) => {
    try {
        const todos = await TodoModel.find().sort({ timestamp: -1 });
        res.json(todos);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. POST New Todo
app.post('/api/todos', async (req, res) => {
    try {
        const { content, priority } = req.body;
        const newTodo = new TodoModel({ content, priority });
        await newTodo.save();
        res.status(201).json(newTodo);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 4. PUT Update Todo (Toggle status, edit content or priority)
app.put('/api/todos/:id', async (req, res) => {
    try {
        const updatedTodo = await TodoModel.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true }
        );
        res.json(updatedTodo);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// 5. DELETE All Completed Todos
app.delete('/api/todos/clear-completed', async (req, res) => {
    try {
        const result = await TodoModel.deleteMany({ completed: true });
        res.json({ message: `Đã dọn dẹp ${result.deletedCount} nhiệm vụ hoàn thành` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 6. DELETE Single Todo
app.delete('/api/todos/:id', async (req, res) => {
    try {
        await TodoModel.findByIdAndDelete(req.params.id);
        res.json({ message: "Đã xóa nhiệm vụ thành công" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server ${process.env.APP_NAME} is running on port ${PORT}`);
});
