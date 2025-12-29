#!/bin/bash
# Get CSRF token
echo "Getting CSRF token..."
CSRF_RESPONSE=$(curl -s -c cookies.txt http://localhost:8002/api/csrf-token)
CSRF_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['csrfToken'])")
SESSION_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['sessionToken'])")

# Register first user
echo -e "\nRegistering test user 1..."
curl -s -X POST http://localhost:8002/api/users/register \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: $CSRF_TOKEN" \
  -H "X-Session-Token: $SESSION_TOKEN" \
  -d '{"username":"testuser","email":"test@example.com","password":"OldPassword123!","confirmPassword":"OldPassword123!","firstName":"Test","lastName":"User"}' | python3 -m json.tool

# Create second user
echo -e "\nGetting new CSRF token for user 2..."
CSRF_RESPONSE=$(curl -s -c cookies2.txt http://localhost:8002/api/csrf-token)
CSRF_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['csrfToken'])")
SESSION_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['sessionToken'])")

echo "Registering test user 2..."
curl -s -X POST http://localhost:8002/api/users/register \
  -b cookies2.txt \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: $CSRF_TOKEN" \
  -H "X-Session-Token: $SESSION_TOKEN" \
  -d '{"username":"johndoe","email":"john@example.com","password":"AnotherPass456!","confirmPassword":"AnotherPass456!","firstName":"John","lastName":"Doe"}' | python3 -m json.tool

# Create third user
echo -e "\nGetting new CSRF token for user 3..."
CSRF_RESPONSE=$(curl -s -c cookies3.txt http://localhost:8002/api/csrf-token)
CSRF_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['csrfToken'])")
SESSION_TOKEN=$(echo $CSRF_RESPONSE | python3 -c "import sys, json; print(json.load(sys.stdin)['sessionToken'])")

echo "Registering test user 3..."
curl -s -X POST http://localhost:8002/api/users/register \
  -b cookies3.txt \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: $CSRF_TOKEN" \
  -H "X-Session-Token: $SESSION_TOKEN" \
  -d '{"username":"janedoe","email":"jane@example.com","password":"JanePass789!","confirmPassword":"JanePass789!","firstName":"Jane","lastName":"Doe"}' | python3 -m json.tool

rm -f cookies*.txt
echo -e "\n✅ Done! Created 3 test users."
