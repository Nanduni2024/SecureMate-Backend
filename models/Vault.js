const mongoose = require('mongoose');

const VaultSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['password', 'card', 'note'],
        required: true
    },
    title: {
        type: String,
        required: true
    },
    username: String,
    password: String,
    url: String,
    note: String,
    card_number: String,
    expiry: String,
    cvv: String,
    created_at: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Vault', VaultSchema);
