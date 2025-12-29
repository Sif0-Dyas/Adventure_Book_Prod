# Test Password Reset Utility

## Overview

This utility resets all user passwords in the Adventure Book database to a standard test password for easier testing in development environments.

**⚠️ WARNING: Only use this in development/test environments! Never run this in production!**

## Standard Test Password

All users will have their password reset to: **`Password1!`**

## Usage

### Quick Reset

To reset all user passwords to the test password, run:

```bash
docker-compose exec server node reset-test-passwords.js
```

### Expected Output

```
🔐 Password Reset Utility for Adventure Book Test Environment
============================================================
Target password: Password1!

Connecting to MongoDB...
✅ Connected successfully!

Found 3 user(s) in database

Generating bcrypt hash...
Updating all user passwords...

✅ Successfully updated 3 password(s)
All users can now login with password: "Password1!"

📋 Updated users:
------------------------------------------------------------
  👤 testuser
     Email: test@example.com
     Name: Test User
     Password: Password1!

  👤 johndoe
     Email: john@example.com
     Name: John Doe
     Password: Password1!

  👤 janedoe
     Email: jane@example.com
     Name: Jane Doe
     Password: Password1!

Disconnected from MongoDB
```

## Test Users

After running the password reset, you can login with any of these accounts:

| Username | Email | Password | Name |
|----------|-------|----------|------|
| testuser | test@example.com | Password1! | Test User |
| johndoe | john@example.com | Password1! | John Doe |
| janedoe | jane@example.com | Password1! | Jane Doe |

## Creating Additional Test Users

Use the included script to create test users:

```bash
./create-test-users.sh
```

This will create 3 users with different passwords. Then run the reset script to standardize all passwords to `Password1!`.

## Technical Details

### How It Works

The script:
1. Connects to MongoDB using environment variables from docker-compose
2. Counts existing users in the database
3. Generates a bcrypt hash for "Password1!" (10 salt rounds)
4. Updates all user documents to use the new password hash
5. Lists all updated users with their credentials

### Script Location

- Main script: `server/reset-test-passwords.js`
- Helper scripts: `create-test-users.sh`, `test-login.sh`

### Password Requirements

The test password `Password1!` meets all validation requirements:
- ✅ At least one uppercase letter (P)
- ✅ At least one lowercase letter (assword)
- ✅ At least one number (1)
- ✅ At least one special character (!)
- ✅ Minimum 8 characters

## Testing Login

To verify the password reset worked, use the test login script:

```bash
./test-login.sh
```

Or manually test with curl:

```bash
# Get CSRF token
CSRF_RESPONSE=$(curl -s -c cookies.txt http://localhost:8002/api/csrf-token)
CSRF_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['csrfToken'])")
SESSION_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['sessionToken'])")

# Login
curl -s -X POST http://localhost:8002/api/users/login \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: $CSRF_TOKEN" \
  -H "X-Session-Token: $SESSION_TOKEN" \
  -d '{"email":"test@example.com","password":"Password1!"}'
```

## Troubleshooting

### Script Not Found

Make sure you're in the project root directory:
```bash
cd "/Users/aavalo/Work Coding/PersonalDev/Adventure Book Refactor Project"
```

### Permission Denied

Make scripts executable:
```bash
chmod +x create-test-users.sh test-login.sh
```

### No Users Found

The database is empty. Create users first:
```bash
./create-test-users.sh
```

Then run the password reset:
```bash
docker-compose exec server node reset-test-passwords.js
```

### Connection Error

Ensure Docker containers are running:
```bash
docker-compose ps
```

If services are down, start them:
```bash
docker-compose up -d
```

## Security Notes

- **Development Only**: This utility should only be used in local development/test environments
- **Never in Production**: Running this in production would compromise all user accounts
- **Git Ignore**: The helper scripts (`create-test-users.sh`, `test-login.sh`) are for local use
- **Secure Credentials**: The actual .env file contains cryptographically secure passwords for MongoDB

## Environment Variables

The script uses these environment variables (set in docker-compose):

```env
DB_HOST=mongodb
DB_PORT=27017
DB_NAME=adventure_book
MONGO_APP_USER=adventure_bookuser
MONGO_APP_PASSWORD=<secure-password-from-env>
```

## Cleanup

To remove all test users and start fresh:

```bash
# Stop containers and remove volumes
docker-compose down -v

# Restart containers (recreates empty database)
docker-compose up -d

# Wait for initialization
sleep 10

# Create new test users
./create-test-users.sh

# Reset passwords
docker-compose exec server node reset-test-passwords.js
```

---

**Last Updated**: 2025-10-30
**Author**: Claude AI Assistant
**Purpose**: Development Testing Utility
