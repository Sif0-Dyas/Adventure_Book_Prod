# Adventure Book - Production Deployment Guide

## 📋 Pre-Deployment Checklist

### Critical Security Items
- [ ] Generated production secrets (JWT_SECRET, SESSION_SECRET)
- [ ] Removed .env file from version control
- [ ] Updated OAuth callback URLs for production domain
- [ ] Configured production CLIENT_URL in environment variables
- [ ] Set NODE_ENV=production
- [ ] Reviewed and secured all API credentials

### Infrastructure Items
- [ ] Docker containers run as non-root user
- [ ] CORS origins configured for production domain
- [ ] MongoDB authentication enabled
- [ ] Health check endpoints tested
- [ ] Logging configuration verified

---

## 🚀 Railway Deployment Steps

### 1. Prepare Your Repository

```bash
# Ensure you're in the Adventure Book directory
cd /Users/aavalo/Work\ Coding/PersonalDev/Adventure_Book

# Check git status
git status

# Add and commit all production-ready changes
git add .
git commit -m "Production ready: Security fixes, Docker hardening, OAuth improvements

- Add non-root user to Docker containers
- Implement OAuth state parameter for CSRF protection
- Use secure HTTP-only cookies for auth tokens
- Update CORS configuration for production
- Add comprehensive .env.example template
- Improve test coverage (middleware, models, utils)
"

# Push to remote
git push origin master
```

### 2. Set Up Railway Project

#### Option A: Using Railway CLI
```bash
# Install Railway CLI (if not installed)
npm install -g @railway/cli

# Login to Railway
railway login

# Initialize project
railway init

# Link to existing project (if you have one) OR create new
railway link

# OR create new project
railway new
```

#### Option B: Using Railway Dashboard
1. Go to [railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Connect your GitHub account
5. Select the Adventure Book repository

### 3. Configure Environment Variables

In Railway Dashboard → Your Project → Variables, add:

```bash
# Server Configuration
NODE_ENV=production
PORT=8000
SERVER_URL=https://your-app-name.up.railway.app
CLIENT_URL=https://your-client-domain.up.railway.app

# Database - MongoDB (use Railway MongoDB addon or Atlas)
DB_NAME=adventure_book_prod
DB_HOST=<your-mongodb-host>
DB_PORT=27017
MONGO_APP_USER=<secure-username>
MONGO_APP_PASSWORD=<secure-password>

# Security - CRITICAL: Use generated values!
JWT_SECRET=<paste-generated-jwt-secret-here>
SESSION_SECRET=<paste-generated-session-secret-here>

# OAuth Configuration (update callback URLs first!)
GOOGLE_CLIENT_ID=<your-google-client-id>
GOOGLE_CLIENT_SECRET=<your-google-client-secret>

DISCORD_CLIENT_ID=<your-discord-client-id>
DISCORD_CLIENT_SECRET=<your-discord-client-secret>

MICROSOFT_CLIENT_ID=<your-microsoft-client-id>
MICROSOFT_CLIENT_SECRET=<your-microsoft-client-secret>

# External APIs
BGG_BEARER_TOKEN=<your-boardgamegeek-token>
CLAUDE_API_KEY=<optional-claude-api-key>

# Logging
LOG_LEVEL=info
```

**Generated Secrets (from earlier):**
```bash
JWT_SECRET=045be28d97e319123aa0b4d3ac3e53217e06366ffa73f05fee8864a89eceb6c54e60f4b7b4adacf480d59741530ec3df0164599044e2df49078f67e761386c89

SESSION_SECRET=34770ab0522c3d7cdf056471247449455364b36ce4e6278b2a6fe5a868282fea92ac67349f6d5dc207bb86f5410a0acc0ba91664791a0cd8ef2e99a6c56611e2
```

### 4. Add MongoDB Database

#### Option A: Railway MongoDB Plugin
```bash
# In Railway dashboard
1. Click "New" → "Database" → "Add MongoDB"
2. Railway will automatically create MONGO_URL variable
3. Update your mongoose.config.js to use MONGO_URL if provided
```

#### Option B: MongoDB Atlas (Recommended for Production)
```bash
1. Go to mongodb.com/cloud/atlas
2. Create free cluster
3. Configure network access (allow Railway IPs or 0.0.0.0/0)
4. Create database user
5. Get connection string
6. Add to Railway environment variables
```

### 5. Update OAuth Callback URLs

#### Google OAuth Console
```
1. Go to console.cloud.google.com/apis/credentials
2. Edit your OAuth 2.0 Client ID
3. Add Authorized redirect URIs:
   - https://your-app-name.up.railway.app/api/auth/google/callback
4. Save changes
```

#### Discord Developer Portal
```
1. Go to discord.com/developers/applications
2. Select your application
3. OAuth2 → Redirects
4. Add: https://your-app-name.up.railway.app/api/auth/discord/callback
5. Save changes
```

#### Microsoft Azure Portal
```
1. Go to portal.azure.com
2. Navigate to App Registrations
3. Select your app → Authentication
4. Add redirect URI: https://your-app-name.up.railway.app/api/auth/microsoft/callback
5. Save
```

### 6. Deploy

#### Using Railway CLI:
```bash
# Deploy server
cd server
railway up

# Deploy client (in separate Railway service)
cd ../client
railway up
```

#### Using GitHub Integration:
- Push to your repository
- Railway will automatically deploy on push

### 7. Verify Deployment

```bash
# Test health endpoint
curl https://your-app-name.up.railway.app/api/health

# Expected response:
{
  "uptime": 123.45,
  "message": "OK",
  "checks": {
    "database": { "status": "healthy" },
    "memory": { "status": "healthy" },
    "cpu": { "status": "healthy" }
  }
}

# Test CSRF token endpoint
curl https://your-app-name.up.railway.app/api/csrf-token

# Test CORS
curl -H "Origin: https://your-client-domain.up.railway.app" \
     -H "Access-Control-Request-Method: POST" \
     -H "Access-Control-Request-Headers: X-Requested-With" \
     -X OPTIONS \
     https://your-app-name.up.railway.app/api/users/register
```

---

## 🔒 Post-Deployment Security

### 1. Remove Secrets from Git History (CRITICAL!)

```bash
# If .env was ever committed, remove it from git history
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch server/.env" \
  --prune-empty --tag-name-filter cat -- --all

# Force push (WARNING: Coordinate with team first!)
git push origin --force --all

# Clean up
git for-each-ref --format="delete %(refname)" refs/original | git update-ref --stdin
git reflog expire --expire=now --all
git gc --prune=now --aggressive
```

**Better Alternative:** Rotate all secrets that were exposed
```bash
# Generate new secrets
openssl rand -hex 64  # New JWT_SECRET
openssl rand -hex 64  # New SESSION_SECRET

# Update in Railway dashboard
# Update OAuth credentials if they were exposed
```

### 2. Enable Railway Security Features

```bash
# In Railway Dashboard:
1. Settings → Networking → Enable DDoS Protection
2. Settings → Deployments → Enable automatic backups
3. Settings → Observability → Enable logging
```

### 3. Monitor Application

```bash
# View logs in real-time
railway logs

# Or in Railway dashboard → Deployments → View Logs
```

---

## 📊 Monitoring & Maintenance

### Health Checks

Set up monitoring service (optional but recommended):
- [UptimeRobot](https://uptimerobot.com) - Free tier available
- [Pingdom](https://www.pingdom.com)
- Monitor: `https://your-app-name.up.railway.app/api/health`
- Alert if down for > 5 minutes

### Log Monitoring

```bash
# View application logs
railway logs --tail 100

# Filter errors only
railway logs | grep "error"

# Watch logs in real-time
railway logs --follow
```

### Database Backups

#### If using Railway MongoDB:
```bash
# In Railway dashboard → Database → Backups
# Enable automatic backups (if available in your plan)
```

#### If using MongoDB Atlas:
```bash
# Atlas has automatic backups enabled
# Configure backup schedule in Atlas dashboard
```

---

## 🔄 Updating the Application

### Standard Deployment
```bash
# Make changes locally
git add .
git commit -m "Description of changes"
git push origin master

# Railway auto-deploys on push (if GitHub integration enabled)
```

### Manual Deployment
```bash
# Using Railway CLI
railway up

# Force rebuild
railway up --force
```

### Rollback
```bash
# In Railway dashboard:
1. Go to Deployments
2. Find previous successful deployment
3. Click "Redeploy"
```

---

## 🐛 Troubleshooting

### Application Won't Start

```bash
# Check logs
railway logs

# Common issues:
1. Missing environment variables → Check Railway Variables tab
2. Database connection failed → Verify MONGO credentials
3. Port binding → Ensure PORT variable is set correctly
```

### OAuth Not Working

```bash
# Checklist:
1. Verify callback URLs match exactly (including https://)
2. Check CLIENT_URL and SERVER_URL are correct
3. Verify OAuth credentials are set in Railway
4. Check application logs for OAuth errors
```

### Database Connection Issues

```bash
# Test MongoDB connection
railway run node -e "
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URL || 'your-connection-string')
  .then(() => console.log('✅ Connected'))
  .catch(err => console.error('❌ Error:', err));
"
```

### CORS Errors

```bash
# Verify CLIENT_URL is set correctly
railway variables

# Check server logs for CORS warnings
railway logs | grep "CORS"

# Ensure origin is whitelisted in server.js
```

---

## 📈 Scaling

### Vertical Scaling (Railway)
```bash
# In Railway dashboard → Settings → Resources
# Upgrade plan for more RAM/CPU
```

### Horizontal Scaling
```bash
# Deploy multiple instances behind load balancer
# Requires Redis for session management (future enhancement)
```

---

## 🔐 Security Best Practices

### Regular Maintenance
- [ ] Rotate secrets every 90 days
- [ ] Update dependencies monthly (`npm audit fix`)
- [ ] Review access logs weekly
- [ ] Monitor for failed login attempts
- [ ] Keep OAuth credentials up to date

### Security Headers (Already Implemented)
- ✅ Helmet.js with CSP
- ✅ HSTS enabled
- ✅ CSRF protection
- ✅ Rate limiting
- ✅ HTTP-only cookies for auth

### Additional Recommendations
- Set up error tracking (Sentry, Rollbar)
- Enable 2FA for Railway account
- Use Railway's IP allowlist for admin routes
- Regular security audits
- Monitor for CVEs in dependencies

---

## 📞 Support & Resources

- Railway Docs: https://docs.railway.app
- Adventure Book Issues: [Your GitHub Issues URL]
- MongoDB Atlas Support: https://support.mongodb.com

---

## 🎉 Post-Launch Checklist

- [ ] All health checks passing
- [ ] OAuth flows tested with all providers
- [ ] User registration and login working
- [ ] Database operations functioning
- [ ] Logging operational
- [ ] Monitoring alerts configured
- [ ] Team notified of production URL
- [ ] Documentation updated
- [ ] Backup strategy confirmed
- [ ] Incident response plan reviewed

---

**Deployment Date:** _____________
**Deployed By:** _____________
**Production URL:** _____________
**Database:** _____________

**Notes:**
_____________________________________________
_____________________________________________
_____________________________________________
