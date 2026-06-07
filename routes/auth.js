const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// @route   POST /api/auth/verify
// @desc    Verify Passkey (Login) or Create New User if Email doesn't exist
router.post('/verify', async (req, res) => {
    try {
        const { email, passkey } = req.body;

        if (!email || !passkey) {
            return res.status(400).json({ error: "Email and Passkey are required" });
        }

        // Check if user exists
        let user = await User.findOne({ email });

        if (!user) {
            // Naya User (Signup mode)
            const salt = await bcrypt.genSalt(10);
            const hashedPasskey = await bcrypt.hash(passkey, salt);

            user = new User({ email, passkey: hashedPasskey });
            await user.save();

            return res.status(201).json({ 
                message: "New secure account created!", 
                userId: user._id 
            });
        } else {
            // Purana User (Login mode) -> Verify password
            const isMatch = await bcrypt.compare(passkey, user.passkey);
            if (!isMatch) {
                return res.status(400).json({ error: "Invalid Passkey! Data cannot be recovered without the correct passkey." });
            }

            return res.status(200).json({ 
                message: "Access Granted!", 
                userId: user._id 
            });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Server Error" });
    }
});

module.exports = router;
