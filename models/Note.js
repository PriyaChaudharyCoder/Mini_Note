const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    localId: {
        type: String, // LocalStorage ka unique ID, taaki sync mein aasaani ho
        required: true
    },
    title: {
        type: String,
        default: ''
    },
    content: {
        type: String,
        default: ''
    },
    lastUpdated: {
        type: Number, // Timestamp for sync conflict resolution
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Note', NoteSchema);
