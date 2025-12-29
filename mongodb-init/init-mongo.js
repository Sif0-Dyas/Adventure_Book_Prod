// MongoDB initialization script
// This script runs automatically when the MongoDB container is first created
// It creates a dedicated user for the application with limited privileges

db = db.getSiblingDB('adventure_book');

// Create application user with read/write permissions
db.createUser({
  user: process.env.MONGO_APP_USER || 'adventurebookuser',
  pwd: process.env.MONGO_APP_PASSWORD || 'adventurebookpass',
  roles: [
    {
      role: 'readWrite',
      db: 'adventure_book'
    }
  ]
});

// Create initial collections
db.createCollection('users');
db.createCollection('boardgames');
db.createCollection('friendships');

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true });
db.boardgames.createIndex({ userId: 1 });
db.friendships.createIndex({ requester: 1, recipient: 1 });