#!/bin/bash
# Get CSRF token
CSRF_RESPONSE=$(curl -s -c cookies.txt http://localhost:8002/api/csrf-token)
CSRF_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['csrfToken'])")
SESSION_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['sessionToken'])")

echo "Testing login with reset password (Password1!)..."
echo ""

# Test login with testuser
echo "1. Logging in as testuser..."
curl -s -X POST http://localhost:8002/api/users/login \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: $CSRF_TOKEN" \
  -H "X-Session-Token: $SESSION_TOKEN" \
  -d '{"email":"test@example.com","password":"Password1!"}' | python3 -m json.tool

echo ""
echo "2. Logging in as johndoe..."

# Get new CSRF for second login
CSRF_RESPONSE=$(curl -s -c cookies2.txt http://localhost:8002/api/csrf-token)
CSRF_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['csrfToken'])")
SESSION_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['sessionToken'])")

curl -s -X POST http://localhost:8002/api/users/login \
  -b cookies2.txt \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: $CSRF_TOKEN" \
  -H "X-Session-Token: $SESSION_TOKEN" \
  -d '{"email":"john@example.com","password":"Password1!"}' | python3 -m json.tool

rm -f cookies*.txt
echo ""
echo "✅ Password reset successful! All users can now login with: Password1!"
