const express = require('express');
const router = express.Router();
const Note = require('../models/Note');

// @route   GET /api/notes/:userId
// @desc    Get all notes for a user (Cloud to Local Sync)
router.get('/:userId', async (req, res) => {
    try {
        const notes = await Note.find({ userId: req.params.userId });
        res.status(200).json(notes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Server Error fetching notes" });
    }
});

// @route   POST /api/notes/sync
// @desc    Sync notes from LocalStorage to Cloud
router.post('/sync', async (req, res) => {
    try {
        const { userId, localNotes } = req.body;

        if (!userId || !Array.isArray(localNotes)) {
            return res.status(400).json({ error: "Invalid sync data" });
        }

        // Is simple implementation mein hum array ko loop karke upsert (update or insert) kar rahe hain
        // Taki cloud par hamesha latest copy rahe
        for (let note of localNotes) {
            await Note.findOneAndUpdate(
                { userId: userId, localId: note.id }, // Match condition
                { 
                    title: note.title, 
                    content: note.content, 
                    lastUpdated: note.lastUpdated 
                },
                { upsert: true, new: true } // Upsert means: agar nahi hai toh naya banao, hai toh update karo
            );
        }

        res.status(200).json({ message: "Sync successful" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Sync failed" });
    }
});

// @route   DELETE /api/notes/:userId/:localId
// @desc    Delete a note from Cloud
router.delete('/:userId/:localId', async (req, res) => {
    try {
        await Note.findOneAndDelete({ 
            userId: req.params.userId, 
            localId: req.params.localId 
        });
        res.status(200).json({ message: "Note deleted from cloud" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Delete failed" });
    }
});

module.exports = router;
