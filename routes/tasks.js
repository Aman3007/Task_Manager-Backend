const express = require('express');
const Task = require('../models/Task');
const authMiddleware = require('../middleware/auth');

const router = express.Router();


router.use(authMiddleware);


router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json({ 
      success: true, 
      tasks 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch tasks' 
    });
  }
});


router.post('/', async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ 
        success: false, 
        message: 'Title and content are required' 
      });
    }

    const task = new Task({
      title,
      content,
      userId: req.userId
    });

    await task.save();

    res.status(201).json({ 
      success: true, 
      message: 'Task created successfully',
      task 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create task' 
    });
  }
});


router.put('/:id', async (req, res) => {
  try {
    const { title, content, status } = req.body;

    const task = await Task.findOne({ 
      _id: req.params.id, 
      userId: req.userId 
    });

    if (!task) {
      return res.status(404).json({ 
        success: false, 
        message: 'Task not found' 
      });
    }

    if (title !== undefined) task.title = title;
    if (content !== undefined) task.content = content;
    if (status !== undefined) task.status = status;

    await task.save();

    res.json({ 
      success: true, 
      message: 'Task updated successfully',
      task 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update task' 
    });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ 
      _id: req.params.id, 
      userId: req.userId 
    });

    if (!task) {
      return res.status(404).json({ 
        success: false, 
        message: 'Task not found' 
      });
    }

    res.json({ 
      success: true, 
      message: 'Task deleted successfully' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete task' 
    });
  }
});

module.exports = router;