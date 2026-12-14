# Adventure Book Deployment Guide 🚀

Complete guide for deploying Adventure Book to production environments.

## 🏗️ Architecture Overview

Adventure Book consists of three main components:
- **Frontend**: React application (static files)
- **Backend**: Node.js/Express API server
- **Database**: MongoDB instance

## 📋 Pre-Deployment Checklist

### Environment Setup
- [ ] Production MongoDB database (MongoDB Atlas recommended)
- [ ] Domain name and SSL certificate
- [ ] Environment variables configured
- [ ] Production build tested locally
- [ ] Database indexes created
- [ ] Backup strategy implemented

### Security Checklist
- [ ] Strong JWT secret configured
- [ ] Database connection secured
- [ ] CORS origins configured
- [ ] Rate limiting enabled
- [ ] Input validation implemented
- [ ] Error messages sanitized
- [ ] HTTPS enforced

## 🐳 Docker Production Deployment

### Method 1: Docker Compose (Recommended)

1. **Create Production Docker Compose**
```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  mongodb:
    image: mongo:7.0
    restart: unless-stopped
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${MONGO_ROOT_USER}
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_ROOT_PASSWORD}
      MONGO_INITDB_DATABASE: ${DB_NAME}
    volumes:
      - mongodb_data:/data/db
      - ./mongodb-init:/docker-entrypoint-initdb.d:ro
    networks:
      - adventure_book-network

  server:
    build: 
      context: ./server
      dockerfile: Dockerfile.prod
    restart: unless-stopped
    environment:
      NODE_ENV: production
      PORT: 8002
      MONGODB_URI: mongodb://mongodb:27017/${DB_NAME}
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      - mongodb
    networks:
      - adventure_book-network

  nginx:
    image: nginx:alpine
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/ssl:/etc/nginx/ssl:ro
      - ./client/build:/usr/share/nginx/html:ro
    depends_on:
      - server
    networks:
      - adventure_book-network

volumes:
  mongodb_data:

networks:
  adventure_book-network:
    driver: bridge
```

2. **Create Production Environment File**
```bash
# .env.prod
NODE_ENV=production
DB_NAME=adventure_book_prod
MONGO_ROOT_USER=gamemaster
MONGO_ROOT_PASSWORD=your_secure_password_here
JWT_SECRET=your_super_secure_jwt_secret_minimum_32_characters
REACT_APP_API_URL=https://yourdomain.com/api
```

3. **Create Production Dockerfile for Server**
```dockerfile
# server/Dockerfile.prod
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production

# Copy source code
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodeuser -u 1001

# Change ownership and switch to non-root user
CHOWN nodeuser:nodejs /app
USER nodeuser

EXPOSE 8002

CMD ["npm", "start"]
```

4. **Create Nginx Configuration**
```nginx
# nginx/nginx.conf
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # Gzip compression
    gzip on;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;

    # Upstream backend
    upstream api {
        server server:8002;
    }

    # HTTP -> HTTPS redirect
    server {
        listen 80;
        server_name yourdomain.com www.yourdomain.com;
        return 301 https://$server_name$request_uri;
    }

    # HTTPS server
    server {
        listen 443 ssl http2;
        server_name yourdomain.com www.yourdomain.com;

        # SSL Configuration
        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;
        ssl_session_cache shared:SSL:1m;
        ssl_session_timeout 5m;
        ssl_ciphers HIGH:!aNULL:!MD5;
        ssl_prefer_server_ciphers on;

        # Security headers
        add_header X-Frame-Options DENY;
        add_header X-Content-Type-Options nosniff;
        add_header X-XSS-Protection "1; mode=block";
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

        # API routes
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            
            proxy_pass http://api;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }

        # Special rate limiting for auth endpoints
        location /api/auth/login {
            limit_req zone=login burst=3 nodelay;
            proxy_pass http://api;
        }

        # Frontend static files
        location / {
            root /usr/share/nginx/html;
            index index.html index.htm;
            try_files $uri $uri/ /index.html;
            
            # Cache static assets
            location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
                expires 1y;
                add_header Cache-Control "public, immutable";
            }
        }
    }
}
```

5. **Deploy**
```bash
# Build frontend
cd client && npm run build

# Start production services
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

## ☁️ Cloud Deployment Options

### Option 1: DigitalOcean Droplet

1. **Create Droplet**
   - Ubuntu 22.04 LTS
   - Minimum 2GB RAM, 2 vCPUs
   - Enable monitoring and backups

2. **Server Setup**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
sudo apt install apt-transport-https ca-certificates curl software-properties-common
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update && sudo apt install docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Setup firewall
sudo ufw allow OpenSSH
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

3. **Deploy Application**
```bash
# Clone repository
git clone https://github.com/yourusername/adventure_book.git
cd adventure_book

# Configure environment
cp .env.example .env.prod
# Edit .env.prod with production values

# Deploy
docker-compose -f docker-compose.prod.yml up -d
```

### Option 2: AWS EC2 + RDS

1. **Setup EC2 Instance**
   - t3.medium or larger
   - Amazon Linux 2 or Ubuntu 22.04
   - Security group allowing ports 22, 80, 443

2. **Setup RDS MongoDB (DocumentDB)**
   - Create DocumentDB cluster
   - Configure VPC security groups
   - Note connection string

3. **Deploy on EC2**
```bash
# Similar to DigitalOcean but use DocumentDB connection string
MONGODB_URI=mongodb://username:password@your-cluster.cluster-xxxxxxx.us-east-1.docdb.amazonaws.com:27017/adventure_book?ssl=true&replicaSet=rs0&readPreference=secondaryPreferred&retryWrites=false
```

### Option 3: Heroku (Frontend/Backend Separate)

1. **Backend on Heroku**
```bash
# Create Heroku app
heroku create adventure_book-api

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_jwt_secret
heroku config:set MONGODB_URI=mongodb+srv://...

# Deploy
git subtree push --prefix server heroku main
```

2. **Frontend on Netlify**
```bash
# Build command: npm run build
# Publish directory: build
# Environment variables: REACT_APP_API_URL=https://adventure_book-api.herokuapp.com/api
```

## 🗄️ Database Setup

### MongoDB Atlas (Recommended)

1. **Create Cluster**
   - Choose appropriate tier (M2 minimum for production)
   - Select region closest to your users
   - Configure network access (add your server IPs)

2. **Create Database User**
```javascript
// In MongoDB Atlas
db.createUser({
  user: "gamemaster",
  pwd: "secure_password",
  roles: [
    { role: "dbOwner", db: "adventure_book" }
  ]
});
```

3. **Connection String**
```
mongodb+srv://<username>:<password>@<cluster>.mongodb.net/adventure_book?retryWrites=true&w=majority
```

### Self-Hosted MongoDB

1. **Install MongoDB**
```bash
# Ubuntu 22.04
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update && sudo apt install -y mongodb-org

# Start and enable
sudo systemctl start mongod
sudo systemctl enable mongod
```

2. **Secure MongoDB**
```javascript
// Connect to mongo shell
mongo

// Create admin user
use admin
db.createUser({
  user: "admin",
  pwd: "secure_admin_password",
  roles: ["root"]
});

// Create application user
use adventure_book
db.createUser({
  user: "gamemaster",
  pwd: "secure_app_password", 
  roles: ["dbOwner"]
});
```

3. **Enable Authentication**
```yaml
# /etc/mongod.conf
security:
  authorization: enabled
```

## 🚨 Environment Variables

### Backend Environment Variables
```bash
# Required
NODE_ENV=production
PORT=8002
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/adventure_book
JWT_SECRET=your_super_secure_jwt_secret_minimum_32_characters

# Optional
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
LOG_LEVEL=info
```

### Frontend Environment Variables
```bash
# Required
REACT_APP_API_URL=https://yourdomain.com/api

# Optional
REACT_APP_ENVIRONMENT=production
REACT_APP_VERSION=1.0.0
```

## 🔒 Security Hardening

### SSL/TLS Certificate

**Option 1: Let's Encrypt (Free)**
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

**Option 2: Commercial Certificate**
- Purchase from trusted CA
- Install certificate files in nginx/ssl/

### Security Headers
```nginx
# Already included in nginx config above
add_header X-Frame-Options DENY;
add_header X-Content-Type-Options nosniff;
add_header X-XSS-Protection "1; mode=block";
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header Referrer-Policy "strict-origin-when-cross-origin";
add_header Content-Security-Policy "default-src 'self'; img-src 'self' https://cf.geekdo-images.com data:; style-src 'self' 'unsafe-inline';";
```

### Database Security
- Enable authentication
- Use strong passwords
- Restrict network access
- Enable encryption at rest
- Regular security updates

## 📊 Monitoring & Logging

### Application Monitoring
```javascript
// server/middleware/logging.js
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

module.exports = logger;
```

### Health Check Endpoint
```javascript
// server/routes/health.js
router.get('/health', async (req, res) => {
  try {
    // Check database connection
    await mongoose.connection.db.admin().ping();
    
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
      version: process.env.npm_package_version
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});
```

### Log Rotation
```bash
# Install logrotate config
sudo tee /etc/logrotate.d/adventure_book << EOF
/var/log/adventure_book/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 0644 www-data www-data
    postrotate
        docker-compose -f /path/to/docker-compose.prod.yml restart server
    endscript
}
EOF
```

## 🔄 Backup Strategy

### Database Backups
```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/adventure_book"
DB_NAME="adventure_book"

# Create backup directory
mkdir -p $BACKUP_DIR

# MongoDB dump
docker exec adventure_book_mongodb_1 mongodump --db $DB_NAME --out /backup
docker cp adventure_book_mongodb_1:/backup $BACKUP_DIR/$DATE

# Compress backup
tar -czf $BACKUP_DIR/$DATE.tar.gz $BACKUP_DIR/$DATE
rm -rf $BACKUP_DIR/$DATE

# Keep only last 30 days
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete

# Upload to S3 (optional)
aws s3 cp $BACKUP_DIR/$DATE.tar.gz s3://your-backup-bucket/adventure_book/
```

### Automated Backups
```bash
# Add to crontab
0 2 * * * /path/to/backup.sh >> /var/log/adventure_book/backup.log 2>&1
```

## 🚀 Deployment Automation

### CI/CD with GitHub Actions
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: |
        cd client && npm ci
        cd ../server && npm ci
        
    - name: Run tests
      run: |
        cd client && npm test -- --coverage --watchAll=false
        cd ../server && npm test
        
    - name: Build frontend
      run: cd client && npm run build
      
    - name: Deploy to server
      uses: easingthemes/ssh-deploy@main
      env:
        SSH_PRIVATE_KEY: ${{ secrets.SSH_PRIVATE_KEY }}
        REMOTE_HOST: ${{ secrets.REMOTE_HOST }}
        REMOTE_USER: ${{ secrets.REMOTE_USER }}
        SOURCE: "."
        TARGET: "/var/www/adventure_book"
        
    - name: Restart services
      uses: appleboy/ssh-action@v0.1.5
      with:
        host: ${{ secrets.REMOTE_HOST }}
        username: ${{ secrets.REMOTE_USER }}
        key: ${{ secrets.SSH_PRIVATE_KEY }}
        script: |
          cd /var/www/adventure_book
          docker-compose -f docker-compose.prod.yml pull
          docker-compose -f docker-compose.prod.yml up -d
```

## 📈 Performance Optimization

### Database Indexing
```javascript
// Create indexes for better performance
db.boardgames.createIndex({ "user": 1, "status": 1 });
db.boardgames.createIndex({ "user": 1, "title": "text", "designer": "text", "publisher": "text" });
db.boardgames.createIndex({ "loanedTo": 1 });
db.friendships.createIndex({ "requester": 1, "recipient": 1 });
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "username": 1 }, { unique: true });
```

### Nginx Caching
```nginx
# Add to nginx config
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
    add_header Vary Accept-Encoding;
}

# API response caching for static data
location /api/search/ {
    proxy_cache_valid 200 5m;
    proxy_cache_key $uri$is_args$args;
    proxy_pass http://api;
}
```

## 🔧 Troubleshooting

### Common Issues

**MongoDB Connection Failures**
```bash
# Check connection
docker exec -it adventure_book_mongodb_1 mongo --eval "db.runCommand('ping')"

# Check logs
docker logs adventure_book_mongodb_1

# Verify network
docker network ls
docker network inspect adventure_book_adventure_book-network
```

**SSL Certificate Issues**
```bash
# Test certificate
openssl s_client -connect yourdomain.com:443 -servername yourdomain.com

# Check Nginx config
nginx -t

# Reload Nginx
systemctl reload nginx
```

**Application Crashes**
```bash
# Check logs
docker logs adventure_book_server_1

# Check memory usage
docker stats

# Restart specific service
docker-compose -f docker-compose.prod.yml restart server
```

## 📝 Maintenance

### Regular Tasks
- [ ] Update dependencies monthly
- [ ] Check security advisories
- [ ] Monitor disk space
- [ ] Review access logs
- [ ] Test backup restoration
- [ ] Update SSL certificates
- [ ] Performance monitoring
- [ ] Database maintenance

### Update Process
```bash
# 1. Backup current deployment
./backup.sh

# 2. Pull latest changes
git pull origin main

# 3. Update dependencies
cd client && npm audit fix
cd ../server && npm audit fix

# 4. Build and deploy
npm run build
docker-compose -f docker-compose.prod.yml up -d --build

# 5. Verify deployment
curl -f https://yourdomain.com/api/health
```

---

## 📞 Support

For deployment issues:
1. Check application logs
2. Verify environment variables
3. Test database connectivity
4. Review nginx configuration
5. Check firewall settings

**Production Deployment Checklist Complete! 🎉**

*Remember: Always test deployments in a staging environment first!*