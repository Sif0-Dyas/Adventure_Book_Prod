# Adventure Book 🎲

Your ultimate tabletop RPG and board game companion - a comprehensive collection management application with social features, campaign tracking, and BoardGameGeek integration. Your personal codex for epic gaming adventures.

## 🎯 Overview

Adventure Book is a full-stack web application designed for serious tabletop gaming enthusiasts and board game collectors. It combines personal collection management with powerful social features, allowing you to track, organize, and share your tabletop gaming library with fellow adventurers.

Built with enterprise-grade security, scalability, and user experience in mind, Adventure Book provides a professional platform for managing your gaming collection while connecting with the broader gaming community.

## ✨ Key Features

### 📚 Advanced Collection Management
- **BoardGameGeek Integration**: Search and import games directly from BGG's comprehensive database
- **Rich Game Information**: Track publisher, designer, year, player count, complexity ratings, and more
- **Multiple Status Types**: Organize games as Owned, Wishlist, Previously Owned, or Want to Trade
- **Condition Tracking**: Monitor game condition and missing pieces
- **Purchase History**: Record purchase price, date, and location for collection value tracking
- **Personal Ratings & Notes**: Rate games 1-10 and add personal gameplay notes
- **Expansion Management**: Track game expansions separately with individual loan capabilities

### 🎲 Smart Features
- **Advanced Search**: Multi-criteria filtering with text search, status, and sorting options
- **Visual Collection**: Beautiful card-based layout with BoardGameGeek images
- **Statistics Dashboard**: Comprehensive analytics including collection value, loan activity, and play metrics
- **Game Categories & Mechanics**: Automatic tagging from BoardGameGeek data

### 👥 Social Features
- **Friend System**: Send and accept friend requests to connect with other collectors
- **Collection Sharing**: Browse friends' complete collections with detailed game information
- **Game Discovery**: See which friends own games you're interested in
- **Friend Recommendations**: Get suggestions based on mutual gaming interests

### 📤 Comprehensive Loan Management
- **Friend Loans**: Loan games to registered friends with automatic tracking and notifications
- **Manual Loans**: Track loans to non-users by entering custom names
- **Expansion Loans**: Loan individual expansions separately from base games
- **Loan History**: Complete history of all loans given and received with dates
- **Borrowed Games View**: See all games currently borrowed from friends in your collection
- **Easy Returns**: One-click return process with automatic date logging
- **Dual Visibility**: See your loaned games in friends' collections and vice versa

### 🔍 BoardGameGeek Integration
- **Real-time Search**: Live search of BGG's database with intelligent relevance scoring
- **Comprehensive Import**: Automatic import of game details, images, categories, and mechanics
- **Publisher & Designer Data**: Complete publication and design information
- **Rich Metadata**: Complexity ratings, player counts, playing time, and age recommendations

## 🏗️ Technology Stack

### Frontend
- **React 18** - Modern UI framework with hooks and functional components
- **React Router 6** - Client-side routing with nested routes
- **Tailwind CSS** - Utility-first CSS framework for responsive design
- **Axios** - HTTP client for API communication with interceptors
- **Context API** - State management for authentication and themes

### Backend
- **Node.js 18+** - JavaScript runtime environment
- **Express.js 4.18** - Fast, minimalist web framework
- **MongoDB 7.0** - NoSQL document database with aggregation pipelines
- **Mongoose 8.0** - MongoDB ODM with schema validation
- **JWT (jsonwebtoken)** - Secure token-based authentication
- **bcryptjs** - Password hashing with salt rounds

### Security
- **Helmet.js** - Security headers (CSP, HSTS, X-Frame-Options, etc.)
- **express-validator** - Input validation and sanitization
- **express-rate-limit** - Rate limiting to prevent abuse
- **CSRF protection** - Cross-site request forgery prevention
- **Winston** - Comprehensive logging with daily rotation
- **Strong JWT secrets** - 256-bit cryptographically secure tokens

### Infrastructure
- **Docker & Docker Compose** - Containerization for easy deployment
- **MongoDB Replica Set Ready** - Production-ready database setup
- **Environment-based Config** - Secure configuration management

## 🔒 Security Features

Adventure Book implements enterprise-grade security measures:

### Authentication & Authorization
- **JWT Token-based Authentication**: Secure, stateless authentication
- **bcrypt Password Hashing**: Industry-standard password encryption with 10 salt rounds
- **Token Expiration**: Automatic token expiration with refresh capability
- **Protected Routes**: Middleware-based route protection

### Input Validation & Sanitization
- **express-validator**: Comprehensive input validation on all endpoints
- **Data Sanitization**: Automatic HTML and script tag removal
- **Schema Validation**: Mongoose schema-level validation

### Security Headers (Helmet.js)
```javascript
Content-Security-Policy: default-src 'self'
X-DNS-Prefetch-Control: off
X-Frame-Options: SAMEORIGIN
Strict-Transport-Security: max-age=15552000; includeSubDomains
X-Download-Options: noopen
X-Content-Type-Options: nosniff
X-XSS-Protection: 0
```

### Rate Limiting
- **General API**: 1000 requests per 15 minutes
- **Auth Endpoints**: 10 requests per 15 minutes (login/register)
- **IP-based Tracking**: Prevents brute force attacks

### CSRF Protection
- **Token-based**: CSRF tokens for state-changing operations
- **Double-submit Cookies**: Additional protection layer
- **SameSite Cookies**: Modern browser CSRF prevention

### Logging & Monitoring
- **Winston Logger**: Comprehensive logging with levels (error, warn, info, debug)
- **Daily Log Rotation**: Automatic log file management
- **Error Tracking**: Detailed error logs with stack traces
- **Security Event Logging**: Authentication failures, validation errors

### Environment Security
- **Strong Secrets**: 256-bit cryptographically secure JWT secrets
- **Environment Variables**: Sensitive data stored in .env files
- **Docker Secrets**: Production-ready secret management
- **.gitignore**: Prevents accidental commit of sensitive files

## 🚀 Getting Started

### Prerequisites
- Docker and Docker Compose (recommended)
- Git
- Node.js 18+ (for local development)

### Quick Start with Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/adventure-book.git
   cd adventure-book
   ```

2. **Environment Setup**
   ```bash
   # Copy environment template
   cp .env.example .env

   # Edit .env with your secure values
   # IMPORTANT: Generate new secrets for production!
   ```

   **Required Environment Variables:**
   ```bash
   # MongoDB Credentials
   MONGO_ROOT_USER=admin
   MONGO_ROOT_PASSWORD=<generate-secure-password>
   MONGO_APP_USER=adventure_bookuser
   MONGO_APP_PASSWORD=<generate-secure-password>

   # Security (MUST change in production)
   JWT_SECRET=<generate-256-bit-secret>

   # Logging
   LOG_LEVEL=info
   ```

   **Generate Secure Secrets:**
   ```bash
   # Generate strong random secrets (Linux/Mac)
   openssl rand -hex 64

   # Or use Node.js
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

3. **Start all services**
   ```bash
   docker-compose up -d
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8002
   - MongoDB: localhost:27017

5. **View logs**
   ```bash
   docker-compose logs -f

   # Or specific service
   docker-compose logs -f server
   ```

6. **Stop the application**
   ```bash
   docker-compose down

   # Remove volumes (deletes database)
   docker-compose down -v
   ```

### Development Setup

For active development with hot reloading:

1. **Install Dependencies**
   ```bash
   # Frontend
   cd client && npm install

   # Backend
   cd ../server && npm install
   ```

2. **Configure Environment**
   ```bash
   # Create .env in project root
   cp .env.example .env

   # Update with development values
   ```

3. **Start Development Servers**
   ```bash
   # Terminal 1 - Backend with nodemon
   cd server && npm run dev

   # Terminal 2 - Frontend with hot reload
   cd client && npm start
   ```

### Manual Installation (Without Docker)

#### Prerequisites
- Node.js 18+
- MongoDB 7.0+
- npm or yarn

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd adventure-book
   ```

2. **Set up the server**
   ```bash
   cd server
   npm install
   ```

3. **Configure environment variables**
   Create a `.env` file in the project root:
   ```env
   PORT=8002
   DB_NAME=adventure_book
   MONGO_URI=mongodb://localhost:27017/adventure_book

   # Generate secure secrets!
   JWT_SECRET=your-256-bit-secret-here

   # MongoDB credentials (if using auth)
   MONGO_APP_USER=adventure_bookuser
   MONGO_APP_PASSWORD=secure-password-here

   # Logging
   LOG_LEVEL=info
   ```

4. **Set up the client**
   ```bash
   cd ../client
   npm install
   ```

5. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running
   mongod --dbpath /path/to/data
   ```

6. **Run the application**

   Start the server (in the server directory):
   ```bash
   npm run dev
   ```

   Start the client (in the client directory):
   ```bash
   npm start
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8002

## 📱 User Guide

### Getting Started
1. **Register an Account**: Create your account with email and password
2. **Add Your First Game**: Use "Add New Adventure" to search BGG or add manually
3. **Explore Features**: Check out the stats dashboard and collection filters
4. **Connect with Friends**: Use the friends page to find and connect with other collectors

### Managing Your Collection
- **Add Games**: Search BoardGameGeek's database or add games manually
- **Organize Status**: Set games as Owned, Wishlist, Previously Owned, or Want to Trade
- **Track Details**: Add ratings, condition, purchase info, and personal notes
- **Manage Expansions**: Add expansions to base games with separate tracking

### Social Features
- **Find Friends**: Search for users by username, email, or name
- **Send Requests**: Connect with other collectors through friend requests
- **Browse Collections**: View complete game collections of your friends
- **Discover Games**: See which friends own games you're interested in

### Loan Management
- **Loan to Friends**: Select registered friends and track games you've loaned
- **Manual Tracking**: Loan to anyone by entering their name manually
- **View Borrowed**: See games you've borrowed from friends in your collection
- **Easy Returns**: One-click return process with automatic date logging
- **Expansion Loans**: Loan individual expansions separately from base games

## 🔧 API Documentation

### Base URL
```
http://localhost:8002/api
```

### Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | User login | No |
| GET | `/auth/profile` | Get current user profile | Yes |
| PUT | `/auth/profile` | Update user profile | Yes |

**Register User:**
```json
POST /api/auth/register
{
  "username": "string",
  "email": "string",
  "password": "string",
  "firstName": "string",
  "lastName": "string"
}

Response: {
  "token": "jwt-token",
  "user": { ... }
}
```

**Login:**
```json
POST /api/auth/login
{
  "email": "string",
  "password": "string"
}

Response: {
  "token": "jwt-token",
  "user": { ... }
}
```

### Board Game Management

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/boardgames` | Get user's games with filtering | Yes |
| POST | `/boardgames` | Add new game to collection | Yes |
| GET | `/boardgames/:id` | Get specific game details | Yes |
| PUT | `/boardgames/:id` | Update game information | Yes |
| DELETE | `/boardgames/:id` | Remove game from collection | Yes |
| GET | `/boardgames/stats` | Get collection statistics | Yes |
| GET | `/boardgames/loaned-to-me` | Get games borrowed from friends | Yes |

**Query Parameters for GET /boardgames:**
```
?status=owned|wishlist|previously-owned|want-to-trade
&search=<text>
&sort=title|yearPublished|rating|dateAdded
&order=asc|desc
```

**Add Game:**
```json
POST /api/boardgames
{
  "title": "string",
  "bggId": "number",
  "yearPublished": "number",
  "publisher": "string",
  "designer": "string",
  "minPlayers": "number",
  "maxPlayers": "number",
  "playingTime": "number",
  "minAge": "number",
  "complexity": "number",
  "status": "owned|wishlist|previously-owned|want-to-trade",
  "condition": "mint|excellent|good|fair|poor",
  "rating": "number (1-10)",
  "notes": "string",
  "purchasePrice": "number",
  "purchaseDate": "date",
  "purchaseLocation": "string",
  "imageUrl": "string",
  "categories": ["string"],
  "mechanics": ["string"]
}
```

### Loan Management

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| PUT | `/boardgames/:id/loan` | Loan game to registered friend | Yes |
| PUT | `/boardgames/:id/return` | Return loaned game | Yes |
| PUT | `/boardgames/:id/loan-manual` | Track manual loan (by name) | Yes |
| PUT | `/boardgames/:id/return-manual` | Return manual loan | Yes |
| PUT | `/boardgames/:id/loan-expansion` | Loan specific expansion | Yes |
| PUT | `/boardgames/:id/return-expansion` | Return loaned expansion | Yes |

**Loan to Friend:**
```json
PUT /api/boardgames/:id/loan
{
  "friendId": "userId",
  "loanDate": "date (optional, defaults to now)"
}
```

**Manual Loan:**
```json
PUT /api/boardgames/:id/loan-manual
{
  "loanedToName": "string",
  "loanDate": "date (optional)"
}
```

### Friend System

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/friends` | Get friends list | Yes |
| GET | `/friends/pending` | Get pending friend requests | Yes |
| GET | `/friends/sent` | Get sent friend requests | Yes |
| POST | `/friends/request` | Send friend request | Yes |
| PUT | `/friends/accept/:requestId` | Accept friend request | Yes |
| DELETE | `/friends/decline/:requestId` | Decline friend request | Yes |
| DELETE | `/friends/:friendId` | Remove friend | Yes |
| GET | `/friends/:friendId/collection` | View friend's collection | Yes |
| GET | `/friends/:friendId/games/:gameId` | View specific friend's game | Yes |
| GET | `/friends/who-owns` | Find friends who own specific games | Yes |
| GET | `/friends/search` | Search for users to add as friends | Yes |

**Send Friend Request:**
```json
POST /api/friends/request
{
  "friendId": "userId"
}
```

**Search Users:**
```
GET /api/friends/search?query=<username|email|name>
```

### Search & Discovery

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/search/boardgamegeek` | Search BGG database | Yes |

**BoardGameGeek Search:**
```
GET /api/search/boardgamegeek?query=<game-name>

Response: [{
  "bggId": "number",
  "title": "string",
  "yearPublished": "number",
  "imageUrl": "string",
  ...
}]
```

## 💾 Database Schema

### User Model

```javascript
{
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // bcrypt hashed
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  friends: [{ type: ObjectId, ref: 'User' }],
  pendingFriendRequests: [{
    from: { type: ObjectId, ref: 'User' },
    sentAt: { type: Date, default: Date.now }
  }],
  sentFriendRequests: [{
    to: { type: ObjectId, ref: 'User' },
    sentAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}

// Indexes
username: unique
email: unique
```

### BoardGame Model

```javascript
{
  userId: { type: ObjectId, ref: 'User', required: true },

  // Game Information
  title: { type: String, required: true },
  bggId: { type: Number, unique: true, sparse: true },
  yearPublished: { type: Number },
  publisher: { type: String },
  designer: { type: String },

  // Player & Time Info
  minPlayers: { type: Number },
  maxPlayers: { type: Number },
  playingTime: { type: Number },
  minAge: { type: Number },
  complexity: { type: Number, min: 0, max: 5 },

  // Collection Status
  status: {
    type: String,
    enum: ['owned', 'wishlist', 'previously-owned', 'want-to-trade'],
    default: 'owned'
  },
  condition: {
    type: String,
    enum: ['mint', 'excellent', 'good', 'fair', 'poor']
  },

  // Personal Info
  rating: { type: Number, min: 1, max: 10 },
  notes: { type: String },

  // Purchase Info
  purchasePrice: { type: Number },
  purchaseDate: { type: Date },
  purchaseLocation: { type: String },

  // Metadata
  imageUrl: { type: String },
  categories: [{ type: String }],
  mechanics: [{ type: String }],

  // Loan Tracking
  isLoaned: { type: Boolean, default: false },
  loanedTo: { type: ObjectId, ref: 'User' },
  loanedToName: { type: String }, // For manual loans
  loanDate: { type: Date },
  loanHistory: [{
    loanedTo: { type: ObjectId, ref: 'User' },
    loanedToName: { type: String },
    loanDate: { type: Date },
    returnDate: { type: Date }
  }],

  // Expansions
  expansions: [{
    title: { type: String, required: true },
    bggId: { type: Number },
    yearPublished: { type: Number },
    condition: { type: String },
    notes: { type: String },
    isLoaned: { type: Boolean, default: false },
    loanedTo: { type: ObjectId, ref: 'User' },
    loanedToName: { type: String },
    loanDate: { type: Date }
  }],

  // Borrowed Game Info
  borrowedFrom: { type: ObjectId, ref: 'User' },
  borrowDate: { type: Date },

  // Timestamps
  dateAdded: { type: Date, default: Date.now },
  lastModified: { type: Date, default: Date.now }
}

// Indexes
userId: 1
bggId: 1 (unique, sparse)
status: 1
isLoaned: 1
{ userId: 1, title: 1 }
```

### Friendship Model

```javascript
{
  requester: { type: ObjectId, ref: 'User', required: true },
  recipient: { type: ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined'],
    default: 'pending'
  },
  createdAt: { type: Date, default: Date.now },
  respondedAt: { type: Date }
}

// Indexes
{ requester: 1, recipient: 1 }: unique
status: 1
```

## 🧪 Testing

### Manual Testing

```bash
# Start test environment
docker-compose up -d

# Run manual tests
npm test
```

### API Testing with cURL

**Register User:**
```bash
curl -X POST http://localhost:8002/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:8002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Get Games (with auth):**
```bash
curl http://localhost:8002/api/boardgames \
  -H "Authorization: Bearer <your-jwt-token>"
```

## 📦 Deployment

### Docker Production Deployment

1. **Update environment variables**
   ```bash
   # Generate production secrets
   JWT_SECRET=$(openssl rand -hex 64)
   MONGO_ROOT_PASSWORD=$(openssl rand -hex 32)
   MONGO_APP_PASSWORD=$(openssl rand -hex 32)
   ```

2. **Build production images**
   ```bash
   docker-compose -f docker-compose.prod.yml build
   ```

3. **Start services**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

4. **Enable SSL/TLS**
   - Use a reverse proxy (nginx, Traefik)
   - Configure Let's Encrypt certificates
   - Update CORS settings

### Security Checklist for Production

- [ ] Generate strong, unique JWT_SECRET (256-bit minimum)
- [ ] Use strong MongoDB passwords
- [ ] Enable MongoDB authentication
- [ ] Configure firewall rules
- [ ] Enable HTTPS/SSL
- [ ] Set NODE_ENV=production
- [ ] Configure proper CORS origins
- [ ] Enable rate limiting
- [ ] Set up log rotation
- [ ] Configure backup strategy
- [ ] Enable MongoDB replica set
- [ ] Set secure cookie flags
- [ ] Review and test CSP headers
- [ ] Set up monitoring and alerts
- [ ] Configure DDoS protection
- [ ] Review API endpoint permissions

### Environment Variables Reference

```bash
# Server Configuration
PORT=8002
NODE_ENV=production

# Database
MONGO_URI=mongodb://username:password@host:port/database
DB_NAME=adventure_book
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=<strong-password>
MONGO_APP_USER=adventure_bookuser
MONGO_APP_PASSWORD=<strong-password>

# Security
JWT_SECRET=<256-bit-secret>

# Logging
LOG_LEVEL=info

# CORS (production)
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

## 🐛 Troubleshooting

### Common Issues

**Issue: MongoDB Connection Failed**
```bash
# Check MongoDB is running
docker-compose ps

# Check MongoDB logs
docker-compose logs mongodb

# Verify connection string in .env
MONGO_URI=mongodb://adventure_bookuser:password@mongodb:27017/adventure_book
```

**Issue: Authentication Errors**
```bash
# Verify JWT_SECRET is set
docker-compose exec server printenv | grep JWT_SECRET

# Check token expiration
# Tokens expire after configured time (default: 24h)
```

**Issue: Port Already in Use**
```bash
# Check what's using the port
lsof -i :8002

# Kill the process or change PORT in .env
```

**Issue: Docker Build Fails**
```bash
# Clean Docker cache
docker system prune -a

# Rebuild without cache
docker-compose build --no-cache
```

## 📈 Performance Optimization

### Database Optimization
- Indexes on frequently queried fields (userId, bggId, status)
- Aggregation pipelines for complex queries
- Connection pooling
- Query result caching (planned)

### API Optimization
- Response compression (gzip)
- Pagination for large result sets
- Field selection (limit returned data)
- CDN for static assets (planned)

### Frontend Optimization
- Code splitting with React.lazy
- Image lazy loading
- Debounced search inputs
- Optimized re-renders with React.memo

## 🗺️ Roadmap

### Planned Features
- [ ] Mobile app (React Native)
- [ ] Game play session tracking
- [ ] Achievement system
- [ ] Collection value tracking over time
- [ ] Trade matching system
- [ ] Event/game night planning
- [ ] Push notifications for loans
- [ ] Barcode scanning (mobile)
- [ ] Import/export collection data
- [ ] Public collection sharing with privacy controls

### Technical Improvements
- [ ] GraphQL API option
- [ ] Redis caching layer
- [ ] Elasticsearch for advanced search
- [ ] WebSocket support for real-time updates
- [ ] Comprehensive test suite
- [ ] CI/CD pipeline
- [ ] Performance monitoring (New Relic/DataDog)

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes**
   ```bash
   git commit -m 'Add amazing feature'
   ```
4. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

### Code Standards
- Follow ESLint configuration
- Write meaningful commit messages
- Add comments for complex logic
- Update documentation for new features
- Test your changes thoroughly

## 📄 Project Structure

```
Adventure Book/
├── server/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── auth.controller.js   # Authentication logic
│   │   ├── boardgame.controller.js
│   │   ├── friend.controller.js
│   │   └── search.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js   # JWT verification
│   │   ├── validate.middleware.js
│   │   ├── rateLimiter.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── user.model.js
│   │   ├── boardgame.model.js
│   │   └── friendship.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── boardgame.routes.js
│   │   ├── friend.routes.js
│   │   └── search.routes.js
│   ├── utils/
│   │   ├── logger.js            # Winston configuration
│   │   └── validators.js        # Input validation
│   ├── logs/                    # Application logs (git-ignored)
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   └── server.js                # Main application entry
├── client/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   ├── BoardGame/
│   │   │   ├── Friends/
│   │   │   ├── Layout/
│   │   │   └── Stats/
│   │   ├── contexts/
│   │   │   ├── AuthContext.js
│   │   │   └── ThemeContext.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── Login.js
│   │   │   ├── Collection.js
│   │   │   ├── Friends.js
│   │   │   └── Stats.js
│   │   ├── services/
│   │   │   ├── api.js           # Axios instance
│   │   │   ├── auth.service.js
│   │   │   ├── boardgame.service.js
│   │   │   └── friend.service.js
│   │   ├── App.js
│   │   └── index.js
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   └── tailwind.config.js
├── mongodb-init/
│   └── init-mongo.js            # Database initialization
├── docker-compose.yml           # Development setup
├── docker-compose.prod.yml      # Production setup
├── .env                         # Environment variables (git-ignored)
├── .env.example                 # Environment template
├── .gitignore
└── README.md
```

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

## 📞 Support

For issues, questions, or contributions:
- **Issues**: [GitHub Issues](https://github.com/yourusername/adventure-book/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/adventure-book/discussions)
- **Email**: support@adventurescodex.com

---

**Built with ❤️ by the Adventure Book Team**

*May your rolls be high and your games plentiful!* 🎲
