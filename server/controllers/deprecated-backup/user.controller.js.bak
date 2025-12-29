const User = require('../models/user.model');
const bcrypt = require('bcryptjs');
const { generateToken } = require('../utils/jwt');
const logger = require('../config/logger.config');

const register = async (req, res) => {
    try {
        // Extract only allowed fields from validated/sanitized request body
        const { username, email, password, confirmPassword, firstName, lastName, bio, profilePicture } = req.body;
        
        const userData = {
            username,
            email,
            password,
            confirmPassword,
            firstName,
            lastName,
            ...(bio && { bio }),
            ...(profilePicture && { profilePicture })
        };
        
        const user = new User(userData);
        const savedUser = await user.save();
        
        const token = generateToken({ 
            id: savedUser._id,
            username: savedUser.username 
        });
        
        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: savedUser._id,
                username: savedUser.username,
                email: savedUser.email,
                firstName: savedUser.firstName,
                lastName: savedUser.lastName,
                bio: savedUser.bio,
                profilePicture: savedUser.profilePicture,
                createdAt: savedUser.createdAt
            },
            token
        });
    } catch (error) {
        logger.error('Registration error:', error);
        
        if (error.code === 11000) {
            const field = Object.keys(error.keyValue)[0];
            return res.status(409).json({ 
                message: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists` 
            });
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation failed',
                errors: Object.values(error.errors).map(e => e.message)
            });
        }
        
        res.status(500).json({ 
            message: 'Registration failed due to server error'
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            // Use same timing to prevent user enumeration
            await bcrypt.compare(password, '$2b$10$fake.hash.to.prevent.timing.attacks');
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = generateToken({ 
            id: user._id,
            username: user.username 
        });
        
        res.json({
            message: 'Login successful',
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                bio: user.bio,
                profilePicture: user.profilePicture
            },
            token
        });
    } catch (error) {
        logger.error('Login error:', error);
        res.status(500).json({ message: 'Login failed due to server error' });
    }
};

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Failed to get profile', error: error.message });
    }
};

const updateProfile = async (req, res) => {
    try {
        // Extract only allowed fields from validated/sanitized request body
        const { username, firstName, lastName, bio, profilePicture } = req.body;
        
        const allowedUpdates = {};
        if (username !== undefined) allowedUpdates.username = username;
        if (firstName !== undefined) allowedUpdates.firstName = firstName;
        if (lastName !== undefined) allowedUpdates.lastName = lastName;
        if (bio !== undefined) allowedUpdates.bio = bio;
        if (profilePicture !== undefined) allowedUpdates.profilePicture = profilePicture;
        
        const user = await User.findByIdAndUpdate(
            req.user._id, 
            allowedUpdates, 
            { 
                new: true, 
                runValidators: true,
                context: 'query'
            }
        ).select('-password');
        
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        res.json({ 
            message: 'Profile updated successfully', 
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                bio: user.bio,
                profilePicture: user.profilePicture,
                updatedAt: user.updatedAt
            }
        });
    } catch (error) {
        logger.error('Profile update error:', error);
        
        if (error.code === 11000) {
            const field = Object.keys(error.keyValue)[0];
            return res.status(409).json({ 
                message: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists` 
            });
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: 'Validation failed',
                errors: Object.values(error.errors).map(e => e.message)
            });
        }
        
        res.status(500).json({ message: 'Failed to update profile due to server error' });
    }
};

module.exports = {
    register,
    login,
    getProfile,
    updateProfile
};