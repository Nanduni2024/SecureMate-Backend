const express = require('express');
const router = express.Router();
const Profile = require('../models/Profile');
const Settings = require('../models/Settings');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for avatar uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = './uploads/avatars';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        cb(null, req.params.id + '-' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Get Profile
router.get('/:id/profile', async (req, res) => {
    try {
        const profile = await Profile.findOne({ user_id: req.params.id });
        if (!profile) return res.status(404).json({ msg: 'Profile not found' });
        res.json(profile);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Get Settings
router.get('/:id/settings', async (req, res) => {
    try {
        const settings = await Settings.findOne({ user_id: req.params.id });
        if (!settings) return res.status(404).json({ msg: 'Settings not found' });
        res.json(settings);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Update Profile
router.put('/:id/profile', async (req, res) => {
    try {
        let profile = await Profile.findOne({ user_id: req.params.id });
        if (!profile) {
            profile = new Profile({ user_id: req.params.id, ...req.body });
        } else {
            profile = await Profile.findOneAndUpdate(
                { user_id: req.params.id },
                { $set: req.body },
                { new: true, upsert: true }
            );
        }
        res.json(profile);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Update Settings
router.put('/:id/settings', async (req, res) => {
    try {
        let settings = await Settings.findOne({ user_id: req.params.id });
        if (!settings) {
            settings = new Settings({ user_id: req.params.id, ...req.body });
        } else {
            settings = await Settings.findOneAndUpdate(
                { user_id: req.params.id },
                { $set: req.body },
                { new: true, upsert: true }
            );
        }
        res.json(settings);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Upload Avatar
router.post('/:id/avatar', upload.single('avatar'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ msg: 'No file uploaded' });

        const avatar_url = `/uploads/avatars/${req.file.filename}`;
        await Profile.findOneAndUpdate(
            { user_id: req.params.id },
            { $set: { avatar_url } },
            { new: true, upsert: true }
        );
        res.json({ avatar_url });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Get Notifications (Simple implementation or mock)
router.get('/:id/notifications', async (req, res) => {
    try {
        // Mock notifications for now
        const notifications = [
            { id: 1, text: 'Welcome to SecureMate!', date: new Date(), read: false },
            { id: 2, text: 'Your last scan was completed successfully.', date: new Date(), read: true }
        ];
        res.json(notifications);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
