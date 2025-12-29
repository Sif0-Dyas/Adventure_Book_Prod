/**
 * Password Reset Script
 * Usage: node scripts/resetPassword.js <email> <newPassword>
 *
 * Example: node scripts/resetPassword.js user@example.com NewPass123!
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/user.model');

// Get command line arguments
const email = process.argv[2];
const newPassword = process.argv[3];

if (!email || !newPassword) {
    console.error('❌ Error: Missing arguments');
    console.log('\nUsage: node scripts/resetPassword.js <email> <newPassword>');
    console.log('Example: node scripts/resetPassword.js user@example.com NewPass123!');
    process.exit(1);
}

// Password validation
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
if (!passwordRegex.test(newPassword)) {
    console.error('❌ Error: Password does not meet requirements');
    console.log('\nPassword must contain:');
    console.log('  • At least 8 characters');
    console.log('  • One uppercase letter (A-Z)');
    console.log('  • One lowercase letter (a-z)');
    console.log('  • One number (0-9)');
    console.log('  • One special character (@$!%*?&)');
    process.exit(1);
}

async function resetPassword() {
    try {
        // Connect to database
        const mongoUri = process.env.MONGODB_URI || 'mongodb://adventure_bookuser:adventure_bookpass@mongodb:27017/adventure_book';
        await mongoose.connect(mongoUri);
        console.log('✅ Connected to database');

        // Find user
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            console.error(`❌ Error: No user found with email: ${email}`);
            process.exit(1);
        }

        console.log(`\n📧 Found user: ${user.username} (${user.firstName} ${user.lastName})`);

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password directly using updateOne to bypass validation
        await User.updateOne(
            { _id: user._id },
            { $set: { password: hashedPassword } }
        );

        console.log('✅ Password successfully reset!');
        console.log('\n🔐 You can now log in with:');
        console.log(`   Email: ${email}`);
        console.log(`   Password: ${newPassword}`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Error resetting password:', error.message);
        process.exit(1);
    }
}

resetPassword();
