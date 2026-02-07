const mongoose = require('mongoose');

const SettingsSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    theme: {
        type: String,
        default: 'light'
    },
    notifications: {
        type: Boolean,
        default: true
    },
    two_factor: {
        type: Boolean,
        default: false
    },
    auto_lock: {
        type: String,
        default: '15 minutes'
    },
    backups: {
        type: Boolean,
        default: true
    }
});

module.exports = mongoose.model('Settings', SettingsSchema);
