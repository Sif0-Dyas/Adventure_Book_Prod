#!/usr/bin/env node
/**
 * Password Verification Utility
 * Usage: node verify-password.js <email> <password>
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// MongoDB connection details
const MONGO_URI = process.env.MONGO_URI ||
  `mongodb://${process.env.MONGO_APP_USER}:${process.env.MONGO_APP_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}?authSource=${process.env.DB_NAME}`;

async function verifyPassword(email, testPassword) {
  try {
    console.log('🔍 Password Verification Utility');
    console.log('=' .repeat(60));
    console.log(`Email: ${email}`);
    console.log(`Testing password: ${testPassword}\n`);

    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected\n');

    // Get user from database
    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    const user = await usersCollection.findOne({ email });

    if (!user) {
      console.log('❌ User not found with that email\n');
      console.log('Available users:');
      const allUsers = await usersCollection.find({}, {
        projection: { email: 1, username: 1, _id: 0 }
      }).toArray();
      allUsers.forEach(u => console.log(`  - ${u.email} (${u.username})`));
    } else {
      console.log('✅ User found:');
      console.log(`   Username: ${user.username}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Name: ${user.firstName} ${user.lastName}`);
      console.log(`   Password Hash: ${user.password.substring(0, 20)}...\n`);

      // Test password
      console.log('Testing password...');
      const isMatch = await bcrypt.compare(testPassword, user.password);

      if (isMatch) {
        console.log('✅ PASSWORD MATCHES! Login should work.\n');
      } else {
        console.log('❌ PASSWORD DOES NOT MATCH\n');

        // Try variations
        console.log('Testing common variations:');
        const variations = [
          testPassword.toLowerCase(),
          testPassword.toUpperCase(),
          testPassword.trim(),
          testPassword.replace('!', ''),
          'Password1!',
          'password1!',
          'PASSWORD1!'
        ];

        for (const variation of variations) {
          if (variation === testPassword) continue;
          const matches = await bcrypt.compare(variation, user.password);
          if (matches) {
            console.log(`✅ FOUND MATCH: "${variation}"`);
          }
        }
      }
    }

    await mongoose.connection.close();
    console.log('\nDisconnected from MongoDB');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Get command line arguments
const email = process.argv[2];
const password = process.argv[3];

if (!email || !password) {
  console.log('Usage: node verify-password.js <email> <password>');
  console.log('Example: node verify-password.js test@example.com Password1!');
  process.exit(1);
}

verifyPassword(email, password);
