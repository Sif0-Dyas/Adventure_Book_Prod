#!/bin/bash
CSRF_RESPONSE=$(curl -s -c cookies-test.txt http://localhost:8002/api/csrf-token)
CSRF_TOKEN=$(echo "$CSRF_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['csrfToken'])")
SESSION_TOKEN=$(echo "$CSRF_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin)['sessionToken'])")

echo "Testing login with Password1!..."
curl -s -X POST http://localhost:8002/api/users/login \
  -b cookies-test.txt \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: $CSRF_TOKEN" \
  -H "X-Session-Token: $SESSION_TOKEN" \
  -d '{"email":"test@example.com","password":"Password1!"}' | python3 -m json.tool

rm -f cookies-test.txt
