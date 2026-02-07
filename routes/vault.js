const express = require('express');
const router = express.Router();
const Vault = require('../models/Vault');

// Get all vault items for a user
router.get('/user/:id', async (req, res) => {
    try {
        const items = await Vault.find({ user_id: req.params.id }).sort({ created_at: -1 });
        res.json(items);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Create a vault item
router.post('/', async (req, res) => {
    try {
        const newItem = new Vault(req.body);
        const item = await newItem.save();
        res.json(item);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Delete a vault item
router.delete('/:id', async (req, res) => {
    try {
        const item = await Vault.findById(req.params.id);
        if (!item) return res.status(404).json({ msg: 'Item not found' });
        await item.deleteOne();
        res.json({ msg: 'Item removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
