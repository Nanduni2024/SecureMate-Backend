const mongoose = require('mongoose');

const ProfileSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    full_name: {
        type: String,
        default: ''
    },
    avatar_url: {
        type: String,
        default: ''
    },
    phone: {
        type: String,
        default: ''
    }
});

module.exports = mongoose.model('Profile', ProfileSchema);
