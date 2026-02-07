const mongoose = require('mongoose');

const ScanSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    url: {
        type: String,
        required: true
    },
    threat_score: {
        type: Number,
        default: 0
    },
    risk_level: {
        type: String,
        enum: ['safe', 'warning', 'dangerous'],
        default: 'safe'
    },
    ai_summary: {
        type: String,
        default: ''
    },
    created_at: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Scan', ScanSchema);
