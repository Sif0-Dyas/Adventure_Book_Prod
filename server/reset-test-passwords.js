#!/usr/bin/env node
/**
 * Reset all user passwords to "Password1!" for testing
 *
 * Usage:
 *   Inside Docker: docker-compose exec server node reset-test-passwords.js
 *   Locally: node server/reset-test-passwords.js
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// MongoDB connection details
const MONGO_URI = process.env.MONGO_URI ||
  `mongodb://${process.env.MONGO_APP_USER}:${process.env.MONGO_APP_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}?authSource=${process.env.DB_NAME}`;

// The test password we want to set
const TEST_PASSWORD = 'Password1!';

async function resetPasswords() {
  try {
    console.log('🔐 Password Reset Utility for Adventure Book Test Environment');
    console.log('=' .repeat(60));
    console.log(`Target password: ${TEST_PASSWORD}\n`);

    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected successfully!\n');

    // Get reference to users collection
    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Count existing users
    const userCount = await usersCollection.countDocuments();
    console.log(`Found ${userCount} user(s) in database`);

    if (userCount === 0) {
      console.log('\n⚠️  No users found. Database is empty.');
      console.log('Create some users first, then run this script to reset their passwords.\n');
    } else {
      // Generate bcrypt hash for the test password
      console.log('\nGenerating bcrypt hash...');
      const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10);

      // Update all user passwords
      console.log('Updating all user passwords...');
      const result = await usersCollection.updateMany(
        {}, // Match all users
        { $set: { password: passwordHash } }
      );

      console.log(`\n✅ Successfully updated ${result.modifiedCount} password(s)`);
      console.log(`All users can now login with password: "${TEST_PASSWORD}"`);

      // List all usernames
      const users = await usersCollection.find({}, {
        projection: { username: 1, email: 1, firstName: 1, lastName: 1, _id: 0 }
      }).toArray();

      console.log('\n📋 Updated users:');
      console.log('-'.repeat(60));
      users.forEach(user => {
        console.log(`  👤 ${user.username}`);
        console.log(`     Email: ${user.email}`);
        console.log(`     Name: ${user.firstName} ${user.lastName}`);
        console.log(`     Password: ${TEST_PASSWORD}`);
        console.log('');
      });
    }

    await mongoose.connection.close();
    console.log('Disconnected from MongoDB\n');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run the script
resetPasswords();
