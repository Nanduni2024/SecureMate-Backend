const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Profile = require('../models/Profile');
const Settings = require('../models/Settings');

// Register
router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        // Create user
        user = new User({
            email,
            password_hash
        });

        await user.save();

        // Create initial profile and settings
        const profile = new Profile({ user_id: user._id });
        await profile.save();

        const settings = new Settings({ user_id: user._id });
        await settings.save();

        // Return JWT
        const payload = {
            user: {
                id: user._id
            }
        };

        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
            if (err) throw err;
            res.json({ token });
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check user
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid Credentials' });
        }

        // Return JWT
        const payload = {
            user: {
                id: user._id
            }
        };

        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
            if (err) throw err;
            res.json({ token });
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

const passport = require('passport');
const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// @route   POST api/auth/google/verify
// @desc    Verify Google ID Token and login/register
// @access  Public
router.post('/google/verify', async (req, res) => {
    try {
        const { credential } = req.body;
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });
        const payload = ticket.getPayload();
        const { email, sub: googleId, name, picture } = payload;

        let user = await User.findOne({ email });

        if (!user) {
            user = await User.create({
                email,
                googleId,
            });

            // Create initial profile and settings
            const profile = new Profile({
                user_id: user._id,
                full_name: name,
                avatar_url: picture
            });
            await profile.save();

            const settings = new Settings({ user_id: user._id });
            await settings.save();
        } else {
            // Update googleId if not present
            if (!user.googleId) {
                user.googleId = googleId;
                await user.save();
            }
        }

        // Generate JWT
        const jwtPayload = {
            user: {
                id: user._id
            }
        };

        jwt.sign(jwtPayload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
            if (err) throw err;
            res.json({ token });
        });
    } catch (err) {
        console.error('Google verification error:', err);
        res.status(401).json({ msg: 'Token verification failed' });
    }
});

// @route   GET api/auth/google
// @desc    Authenticate with Google
// @access  Public
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));

// @route   GET api/auth/google/simulate
// @desc    Simulate Google Auth (Development only)
// @access  Public
router.get('/google/simulate', async (req, res) => {
    try {
        const mockEmail = req.query.email || 'mockuser@gmail.com';
        let user = await User.findOne({ email: mockEmail });

        if (!user) {
            user = await User.create({
                email: mockEmail,
                googleId: `mock_google_id_${Date.now()}`
            });

            // Create initial profile and settings
            const profile = new Profile({
                user_id: user._id,
                full_name: mockEmail.split('@')[0],
                avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${mockEmail}`
            });
            await profile.save();

            const settings = new Settings({ user_id: user._id });
            await settings.save();
        }

        // Generate JWT
        const payload = {
            user: {
                id: user._id
            }
        };

        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
            if (err) throw err;
            res.redirect(`http://localhost:5173/login?token=${token}`);
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

// @route   GET api/auth/github/simulate
// @desc    Simulate GitHub Auth (Development only)
// @access  Public
router.get('/github/simulate', async (req, res) => {
    try {
        const mockEmail = req.query.email || 'mockgithubuser@github.com';
        let user = await User.findOne({ email: mockEmail });

        if (!user) {
            user = await User.create({
                email: mockEmail,
                githubId: `mock_github_id_${Date.now()}`
            });

            // Create initial profile and settings
            const profile = new Profile({
                user_id: user._id,
                full_name: mockEmail.split('@')[0],
                avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${mockEmail}`
            });
            await profile.save();

            const settings = new Settings({ user_id: user._id });
            await settings.save();
        }

        // Generate JWT
        const payload = {
            user: {
                id: user._id
            }
        };

        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
            if (err) throw err;
            res.redirect(`http://localhost:5173/login?token=${token}`);
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

// @route   GET api/auth/google/callback
// @desc    Google auth callback
// @access  Public
router.get('/google/callback', passport.authenticate('google', { failureRedirect: '/login', session: false }), (req, res) => {
    // Generate JWT
    const payload = {
        user: {
            id: req.user._id
        }
    };

    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' }, (err, token) => {
        if (err) throw err;
        // Redirect back to frontend with token
        res.redirect(`http://localhost:5173/login?token=${token}`);
    });
});

module.exports = router;
