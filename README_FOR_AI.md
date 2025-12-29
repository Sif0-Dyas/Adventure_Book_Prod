# Quick Start Guide for AI Assistant

## Project: Adventure Book Refactor (Adventure Book)

**Location**: `/Users/aavalo/Work Coding/PersonalDev/Adventure Book Refactor Project`

---

## Current Status (2025-10-30)

### ✅ Working Features
- User authentication (JWT)
- Collection management
- Loan tracking
- Friends system
- Manual game entry
- All security features (Helmet, CSRF, rate limiting)
- MongoDB with secure credentials

### ❌ Broken Features
- **BGG game search** - API returns 401 (authentication required)

### 🔄 Pending Work
- Implement BGG search fix (see `IMPLEMENT_BGG_FIX.md`)
- Waiting for server deployment to permanent hardware

---

## Key Information

### Technology Stack
- **Backend**: Node.js, Express, MongoDB, Docker
- **Frontend**: React 18, Tailwind CSS
- **Database**: MongoDB 7.0
- **Security**: Helmet, CSRF tokens, bcrypt, Winston logging

### Test Users
All users have password: **`Password1!`**
- testuser (test@example.com)
- johndoe (john@example.com)
- janedoe (jane@example.com)

### Important Files
- `IMPLEMENT_BGG_FIX.md` - Complete instructions for fixing BGG search
- `BGG_API_ISSUE.md` - Problem documentation
- `BGG_SOLUTION_OPTIONS.md` - Solution analysis
- `TEST_USERS.md` - Test user credentials
- `TEST_PASSWORD_RESET.md` - Password reset utility docs
- `README.md` - Full application documentation (950+ lines)

### Utilities
- `server/reset-test-passwords.js` - Reset all user passwords
- `server/verify-password.js` - Verify user password
- `create-test-users.sh` - Create test users
- `test-login.sh` - Test login via API

---

## Quick Commands

### Start Application
```bash
cd "/Users/aavalo/Work Coding/PersonalDev/Adventure Book Refactor Project"
docker-compose up -d
```

### View Logs
```bash
docker-compose logs -f server
```

### Reset All Passwords to Password1!
```bash
docker-compose exec server node reset-test-passwords.js
```

### Check Service Status
```bash
docker-compose ps
```

### Access Points
- Frontend: http://localhost:3001
- Backend API: http://localhost:8002
- MongoDB: localhost:27018

---

## When User Asks to Implement BGG Fix

**Step 1**: Read `IMPLEMENT_BGG_FIX.md` completely
**Step 2**: Confirm with user which phase to implement:
- Phase 1: Web scraper (quick fix, 2-3 hours)
- Phase 2: Local database (requires data download, 1-2 days)
- Phase 3: Hybrid system (optimal, 2-3 days)

**Step 3**: Follow the detailed instructions in `IMPLEMENT_BGG_FIX.md`

---

## Important Notes

1. **Database was recently reset** - Old users were lost when fixing MongoDB authentication issue
2. **Storage requirements**: BGG data is ~1-5 GB (NOT TB!)
3. **BGG API is broken** - Not our bug, BGG added authentication requirements
4. **Security is implemented** - App has enterprise-grade security features
5. **This is a learning project** - User is learning dev/deployment

---

## Previous Session Summary

### What Was Accomplished
1. ✅ Fixed MongoDB authentication issues
2. ✅ Updated all security credentials to 256-bit cryptographic secrets
3. ✅ Fixed docker-compose.yml to pass environment variables
4. ✅ Created comprehensive README.md (950+ lines)
5. ✅ Performed security audit on MainStage and Adventure Book
6. ✅ Created password reset utilities
7. ✅ Created 3 test users with standard password
8. ✅ Documented BGG API issue
9. ✅ Created BGG solution options document
10. ✅ Created implementation guide for BGG fix

### What's Pending
1. ⏳ Deploy to permanent server (user's next step)
2. ⏳ Implement BGG search fix (after deployment)
3. ⏳ Import BGG data dump (after deployment)

---

## Common User Questions

**Q**: "How do I reset passwords?"
**A**: Run `docker-compose exec server node reset-test-passwords.js`

**Q**: "Why can't I login?"
**A**: Make sure you're typing `Password1!` exactly (capital P, number 1, exclamation)

**Q**: "Why isn't BGG search working?"
**A**: BGG API now requires authentication. See `BGG_API_ISSUE.md` and `IMPLEMENT_BGG_FIX.md`

**Q**: "How big is the BGG database?"
**A**: ~1-5 GB, not TB. Very manageable.

**Q**: "Can we scrape BGG?"
**A**: Yes, with rate limiting (3+ second delays). See implementation guide.

---

## Session Context Continuation

If user says "continue from where we left off":
1. They were learning about BGG solutions
2. Decided to wait until server deployment
3. Asked for instructions for a fresh session
4. You just created those instructions

Next logical step: Wait for user to deploy server, then implement Phase 1 (web scraper)

---

## Development Environment

- **OS**: macOS (Darwin 24.6.0)
- **Docker**: Running
- **MongoDB**: Port 27018 (external), 27017 (internal)
- **Node**: v22.19.0
- **Working Directory**: `/Users/aavalo/Work Coding/PersonalDev/Adventure Book Refactor Project`

---

**Document Created**: 2025-10-30
**Purpose**: Help AI assistant quickly understand project context in future sessions
