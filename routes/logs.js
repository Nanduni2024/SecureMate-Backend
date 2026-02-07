const express = require('express');
const router = express.Router();
const Log = require('../models/Log');

// Get logs for a user
router.get('/user/:id', async (req, res) => {
    try {
        const logs = await Log.find({ user_id: req.params.id }).sort({ created_at: -1 });
        res.json(logs);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Create a log
router.post('/', async (req, res) => {
    try {
        const { user_id, action, details } = req.body; // Expecting user_id in body for now

        const newLog = new Log({
            user_id,
            action,
            details
        });

        const log = await newLog.save();
        res.json(log);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
