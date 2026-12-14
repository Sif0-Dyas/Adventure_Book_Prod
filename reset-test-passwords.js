#!/usr/bin/env node
/**
 * Reset all user passwords to "Password1!" for testing
 * Usage: MONGO_URI=mongodb://... node reset-test-passwords.js
 */

const mongoose = require('mongoose');

// MongoDB connection details from the environment (never hardcode credentials here)
const MONGO_URI = process.env.MONGO_URI ||
  (process.env.MONGO_APP_USER && process.env.MONGO_APP_PASSWORD
    ? `mongodb://${process.env.MONGO_APP_USER}:${process.env.MONGO_APP_PASSWORD}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || '27018'}/${process.env.DB_NAME || 'adventure_book'}?authSource=${process.env.DB_NAME || 'adventure_book'}`
    : null);

if (!MONGO_URI) {
  console.error('Set MONGO_URI (or MONGO_APP_USER/MONGO_APP_PASSWORD) before running this script.');
  process.exit(1);
}

// Bcrypt hash for "Password1!" (10 salt rounds)
const TEST_PASSWORD_HASH = '$2a$10$m43KLnsL2auaYz.ZA42.E.ES35Fea/addRZ0wjNYtHRd8bkB1XBEO';

async function resetPasswords() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected successfully!\n');

    // Get reference to users collection
    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Count existing users
    const userCount = await usersCollection.countDocuments();
    console.log(`Found ${userCount} user(s) in database`);

    if (userCount === 0) {
      console.log('\nNo users found. Database is empty.');
      console.log('Create some users first, then run this script to reset their passwords.');
    } else {
      // Update all user passwords
      console.log('\nUpdating all user passwords to "Password1!"...');
      const result = await usersCollection.updateMany(
        {}, // Match all users
        { $set: { password: TEST_PASSWORD_HASH } }
      );

      console.log(`\n✅ Successfully updated ${result.modifiedCount} password(s)`);
      console.log('All users can now login with password: Password1!');

      // List all usernames
      const users = await usersCollection.find({}, {
        projection: { username: 1, email: 1, firstName: 1, lastName: 1, _id: 0 }
      }).toArray();

      console.log('\nUpdated users:');
      users.forEach(user => {
        console.log(`  - ${user.username} (${user.email}) - ${user.firstName} ${user.lastName}`);
      });
    }

    await mongoose.connection.close();
    console.log('\nDisconnected from MongoDB');
    process.exit(0);

  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

// Run the script
resetPasswords();
