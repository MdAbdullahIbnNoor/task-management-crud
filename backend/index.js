require('dotenv').config();

const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Setup
const client = new MongoClient(process.env.MONGO_URI);

let db;
let tasksCollection;

// Connect to MongoDB
async function connectDB() {
  try {
    await client.connect();
    db = client.db('taskDb'); // database name
    tasksCollection = db.collection('tasks'); // collection name

    console.log("MongoDB Connected");
  } catch (error) {
    console.error("DB Connection Error:", error);
  }
}

connectDB();


// ================= ROUTES =================

// GET all tasks
app.get('/api/tasks', async (req, res) => {
  try {
    const tasks = await tasksCollection.find().toArray();
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// CREATE task
app.post('/api/tasks', async (req, res) => {
  try {
    const newTask = {
      title: req.body.title,
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await tasksCollection.insertOne(newTask);

    res.json({
      _id: result.insertedId,
      ...newTask
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// UPDATE task
app.put('/api/tasks/:id', async (req, res) => {
  try {
    const id = req.params.id;

    const updatedData = {
      ...req.body,
      updatedAt: new Date()
    };

    await tasksCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updatedData }
    );

    const updatedTask = await tasksCollection.findOne({
      _id: new ObjectId(id)
    });

    res.json(updatedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE task
app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const id = req.params.id;

    await tasksCollection.deleteOne({
      _id: new ObjectId(id)
    });

    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});