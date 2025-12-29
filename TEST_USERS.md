# Adventure Book Test Users

## Current Test Users

All test users have been configured with the standard test password for easier development testing.

### User Credentials

| # | Username | Email | Password | First Name | Last Name |
|---|----------|-------|----------|------------|-----------|
| 1 | testuser | test@example.com | **Password1!** | Test | User |
| 2 | johndoe | john@example.com | **Password1!** | John | Doe |
| 3 | janedoe | jane@example.com | **Password1!** | Jane | Doe |

## Quick Login

You can login to the application using any of these credentials:

**Frontend URL**: http://localhost:3001
**Backend API**: http://localhost:8002

### Example Login (testuser)
- **Email**: `test@example.com`
- **Password**: `Password1!`

### Example Login (johndoe)
- **Email**: `john@example.com`
- **Password**: `Password1!`

### Example Login (janedoe)
- **Email**: `jane@example.com`
- **Password**: `Password1!`

## Password Reset

If you need to reset all passwords back to `Password1!`, run:

```bash
docker-compose exec server node reset-test-passwords.js
```

See [TEST_PASSWORD_RESET.md](TEST_PASSWORD_RESET.md) for more details.

## Creating New Test Users

To create additional test users:

```bash
# Create 3 standard test users
./create-test-users.sh

# Then reset all passwords to Password1!
docker-compose exec server node reset-test-passwords.js
```

## API Testing

### Get CSRF Token
```bash
curl -s -c cookies.txt http://localhost:8002/api/csrf-token
```

### Login via API
```bash
CSRF_RESPONSE=$(curl -s -c cookies.txt http://localhost:8002/api/csrf-token)
CSRF_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['csrfToken'])")
SESSION_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['sessionToken'])")

curl -X POST http://localhost:8002/api/users/login \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: $CSRF_TOKEN" \
  -H "X-Session-Token: $SESSION_TOKEN" \
  -d '{"email":"test@example.com","password":"Password1!"}'
```

### Quick Test Script
```bash
./test-login.sh
```

## User IDs

For API testing, here are the MongoDB ObjectIDs (may change after database reset):

| Username | User ID |
|----------|---------|
| testuser | 6903b0adb3ab3ee75b0780b8 |
| johndoe | 6903b0adb3ab3ee75b0780ba |
| janedoe | 6903b0adb3ab3ee75b0780bc |

**Note**: User IDs change each time you reset the database. Get current IDs by logging in.

## Test Scenarios

### Friendship Testing
1. Login as `testuser`
2. Send friend request to `johndoe`
3. Login as `johndoe`
4. Accept friend request
5. Test collection sharing features

### Collection Testing
1. Login as `testuser`
2. Add board games to collection
3. Test loan functionality to `johndoe`
4. Login as `johndoe`
5. Verify loaned games appear in borrowed section

### Social Features Testing
1. Create connections between all 3 users
2. Test viewing each other's collections
3. Test loan tracking and return functionality
4. Test "who owns" game discovery feature

## Security Notes

⚠️ **Development Environment Only**

- These are test accounts for local development
- Do not use these credentials in production
- All passwords are intentionally simple for testing
- The database can be reset at any time with `docker-compose down -v`

## Troubleshooting Login Issues

### Verify Password is Correct

If login fails, verify the password in the database:

```bash
docker-compose exec server node verify-password.js test@example.com Password1!
```

This will tell you if the password matches and suggest variations if it doesn't.

### Common Issues

1. **Wrong Password** - Make sure you're typing exactly: `Password1!`
   - Capital P
   - Number 1 (not lowercase L)
   - Exclamation mark at the end

2. **CSRF Token Expired** - Refresh the page to get a new CSRF token

3. **Frontend Cache** - Clear browser cache or use incognito mode

4. **Password Not Reset** - Run the reset script again:
   ```bash
   docker-compose exec server node reset-test-passwords.js
   ```

### Test Login via API

To bypass the frontend and test directly:

```bash
./test-curl-login.sh
```

This will show if the API login is working correctly.

## Database Reset

To completely reset and start fresh:

```bash
# Stop and remove all data
docker-compose down -v

# Start fresh
docker-compose up -d

# Wait for initialization
sleep 10

# Create test users
./create-test-users.sh

# Reset passwords to standard
docker-compose exec server node reset-test-passwords.js
```

---

**Last Updated**: 2025-10-30
**Environment**: Local Development
**Standard Password**: `Password1!`
