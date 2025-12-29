# Error Monitoring Setup Guide

This guide helps you set up error monitoring for Adventure Book in production.

---

## Option 1: Sentry (Recommended)

### Why Sentry?
- Free tier: 5,000 events/month
- Excellent error grouping
- Source map support
- Performance monitoring
- Release tracking

### Setup Steps

1. **Create Sentry Account**
   - Go to [sentry.io](https://sentry.io/signup/)
   - Create free account
   - Create new project → Node.js/Express

2. **Install Sentry SDK**
   ```bash
   cd server
   npm install @sentry/node @sentry/profiling-node
   ```

3. **Configure Sentry**

   Create `server/config/sentry.config.js`:
   ```javascript
   const Sentry = require('@sentry/node');
   const { ProfilingIntegration } = require('@sentry/profiling-node');

   const initSentry = () => {
       if (process.env.NODE_ENV !== 'production') {
           return;
       }

       Sentry.init({
           dsn: process.env.SENTRY_DSN,
           environment: process.env.NODE_ENV,
           integrations: [
               new ProfilingIntegration(),
           ],
           // Performance Monitoring
           tracesSampleRate: 0.1, // 10% of transactions
           // Profiling
           profilesSampleRate: 0.1,
       });
   };

   module.exports = { initSentry, Sentry };
   ```

4. **Update server.js**

   Add at the TOP of `server/server.js`:
   ```javascript
   const { initSentry, Sentry } = require('./config/sentry.config');

   // Initialize Sentry FIRST
   initSentry();

   // Rest of your imports...
   const express = require('express');
   // ...
   ```

   Add Sentry middleware BEFORE routes:
   ```javascript
   // After other middleware
   app.use(Sentry.Handlers.requestHandler());
   app.use(Sentry.Handlers.tracingHandler());

   // Your routes here

   // Add error handler AFTER routes but BEFORE your error handler
   app.use(Sentry.Handlers.errorHandler());

   // Your existing global error handler
   app.use(globalErrorHandler);
   ```

5. **Add Environment Variable**

   In Railway → Variables:
   ```bash
   SENTRY_DSN=https://your-sentry-dsn@sentry.io/your-project-id
   ```

6. **Test**
   ```javascript
   // Add test endpoint (remove after testing)
   app.get('/debug-sentry', (req, res) => {
       throw new Error('Test Sentry error!');
   });
   ```

---

## Option 2: LogRocket

### Why LogRocket?
- Session replay
- Console logs captured
- Network monitoring
- Redux/State tracking
- Free tier: 1,000 sessions/month

### Setup Steps

1. **Create Account**
   - Go to [logrocket.com](https://logrocket.com)
   - Sign up for free

2. **Install**
   ```bash
   npm install logrocket
   ```

3. **Initialize**
   ```javascript
   const LogRocket = require('logrocket');

   if (process.env.NODE_ENV === 'production') {
       LogRocket.init(process.env.LOGROCKET_APP_ID);
   }
   ```

---

## Option 3: Railway Native Logging (Free)

Railway provides built-in logging at no extra cost.

### View Logs
```bash
# CLI
railway logs
railway logs --tail 100
railway logs --follow

# Dashboard
Project → Deployments → View Logs
```

### Log Filtering
```bash
# Errors only
railway logs | grep "error"
railway logs | grep "ERROR"

# Specific timeframe
railway logs --since 1h
railway logs --since 2025-12-23
```

### Set Up Alerts (Railway Pro)
1. Railway dashboard → Project → Settings
2. Configure webhooks for deployment events
3. Integrate with Slack/Discord for alerts

---

## Option 4: Better Stack (Logtail)

### Why Better Stack?
- Centralized logging
- Live tailing
- Powerful search
- Alerting
- Free tier: 1GB/month

### Setup
1. Sign up at [betterstack.com/logtail](https://betterstack.com/logtail)
2. Create source → Get source token
3. Install Winston transport:
   ```bash
   npm install @logtail/node @logtail/winston
   ```
4. Update logger config:
   ```javascript
   const { Logtail } = require('@logtail/node');
   const { LogtailTransport } = require('@logtail/winston');

   const logtail = new Logtail(process.env.LOGTAIL_SOURCE_TOKEN);

   const logger = winston.createLogger({
       transports: [
           new LogtailTransport(logtail),
           // ... existing transports
       ]
   });
   ```

---

## Comparison Matrix

| Feature | Sentry | LogRocket | Railway | Better Stack |
|---------|--------|-----------|---------|--------------|
| **Free Tier** | 5K events | 1K sessions | Unlimited | 1GB/month |
| **Error Tracking** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Performance** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐ |
| **Session Replay** | ❌ | ⭐⭐⭐⭐⭐ | ❌ | ❌ |
| **Ease of Setup** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Cost** | Free → $26/mo | Free → $99/mo | Free → $5/mo | Free → $15/mo |

---

## Recommended Setup (Free)

For a complete free monitoring stack:

1. **Sentry** - Error tracking & performance
2. **Railway Logs** - Infrastructure & deployment logs
3. **UptimeRobot** - Health check monitoring (free)

This combination gives you:
- Real-time error notifications
- Performance insights
- Infrastructure logs
- Uptime monitoring
- Zero cost

---

## Quick Start (Sentry)

```bash
# 1. Install
cd /Users/aavalo/Work\ Coding/PersonalDev/Adventure_Book/server
npm install @sentry/node @sentry/profiling-node

# 2. Get DSN from sentry.io

# 3. Add to Railway
railway variables set SENTRY_DSN=your-dsn-here

# 4. Deploy
git add .
git commit -m "Add Sentry error monitoring"
git push

# 5. Test
# Visit https://your-app.railway.app/debug-sentry
# Check Sentry dashboard for error
```

---

## Best Practices

### 1. Don't Log Sensitive Data
```javascript
// Bad
logger.error('Login failed', { password: req.body.password });

// Good
logger.error('Login failed', { email: req.body.email });
```

### 2. Use Context
```javascript
Sentry.setContext('user', {
    id: user.id,
    username: user.username
    // Don't include email, password, tokens
});
```

### 3. Set Up Alerts
- Critical errors → Immediate notification
- Warning threshold → Daily digest
- Performance degradation → Alert if p95 > 1s

### 4. Tag Releases
```javascript
Sentry.init({
    release: process.env.RAILWAY_DEPLOYMENT_ID,
    // ...
});
```

### 5. Filter Noise
```javascript
Sentry.init({
    beforeSend(event, hint) {
        // Don't send 404 errors
        if (event.request?.status_code === 404) {
            return null;
        }
        return event;
    }
});
```

---

## Monitoring Checklist

- [ ] Error tracking tool configured
- [ ] Environment variable (SENTRY_DSN) set
- [ ] Test error sent and received
- [ ] Alerts configured (email/Slack)
- [ ] Team members invited
- [ ] Source maps configured (for client)
- [ ] Release tracking enabled
- [ ] Performance monitoring enabled
- [ ] Uptime monitoring set up (UptimeRobot)
- [ ] Log retention policy set

---

## Next Steps

After setting up monitoring:

1. **Create Dashboard** - Pin key metrics
2. **Set Up Alerts** - Configure notification thresholds
3. **Weekly Reviews** - Review errors and trends
4. **Performance Budget** - Set and monitor performance targets
5. **Incident Playbook** - Document response procedures

---

**Recommendation:** Start with Sentry (free tier) + Railway logs + UptimeRobot. This covers all your monitoring needs at zero cost and can scale as you grow.
