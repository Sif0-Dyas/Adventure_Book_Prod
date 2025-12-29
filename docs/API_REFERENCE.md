# Adventure Book API Reference 🔧

Complete API documentation for Adventure Book backend services.

## Base URL
```
http://localhost:8002/api
```

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Response Format
All API responses follow this format:
```json
{
  "message": "Success message",
  "data": { ... }, // or array for collections
  "error": "Error message" // only present on errors
}
```

---

## 🔐 Authentication Endpoints

### Register User
**POST** `/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe", 
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "user": {
    "_id": "userId",
    "username": "johndoe",
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "token": "jwt_token_here"
}
```

### Login User
**POST** `/auth/login`

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "_id": "userId",
    "username": "johndoe",
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "token": "jwt_token_here"
}
```

### Get User Profile
**GET** `/auth/profile` 🔒

Get current authenticated user's profile.

**Response:**
```json
{
  "_id": "userId",
  "username": "johndoe",
  "email": "john@example.com", 
  "firstName": "John",
  "lastName": "Doe",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

---

## 🎲 Board Game Endpoints

### Get User's Games
**GET** `/boardgames` 🔒

Retrieve user's board game collection with optional filtering.

**Query Parameters:**
- `status` - Filter by status (Owned, Wishlist, Previously Owned, Want to Trade)
- `search` - Text search in title, designer, or publisher
- `sortBy` - Sort field (title, yearPublished, rating, createdAt)
- `sortOrder` - Sort direction (asc, desc)
- `category` - Filter by game category

**Example Request:**
```
GET /api/boardgames?status=Owned&sortBy=title&sortOrder=asc&search=catan
```

**Response:**
```json
[
  {
    "_id": "gameId",
    "title": "Settlers of Catan",
    "status": "Owned",
    "condition": "Good",
    "rating": 8,
    "yearPublished": 1995,
    "minPlayers": 3,
    "maxPlayers": 4,
    "playingTime": 90,
    "designer": "Klaus Teuber",
    "publisher": "Kosmos",
    "imageUrl": "https://cf.geekdo-images.com/...",
    "categories": ["Strategy", "Economic"],
    "mechanics": ["Dice Rolling", "Trading"],
    "purchasePrice": 45.99,
    "purchaseDate": "2024-01-15T00:00:00.000Z",
    "timesPlayed": 12,
    "lastPlayed": "2024-03-01T00:00:00.000Z",
    "loanedTo": null,
    "loanedToName": null,
    "loanDate": null,
    "expansions": [],
    "user": {
      "_id": "userId",
      "username": "johndoe",
      "firstName": "John",
      "lastName": "Doe"
    },
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
]
```

### Add New Game
**POST** `/boardgames` 🔒

Add a new board game to user's collection.

**Request Body:**
```json
{
  "title": "Wingspan",
  "status": "Owned",
  "condition": "New",
  "rating": 9,
  "bggId": 266192,
  "yearPublished": 2019,
  "minPlayers": 1,
  "maxPlayers": 5,
  "playingTime": 70,
  "minAge": 10,
  "complexity": 2.4,
  "designer": "Elizabeth Hargrave",
  "publisher": "Stonemaier Games",
  "imageUrl": "https://cf.geekdo-images.com/...",
  "description": "A beautiful bird-themed engine builder...",
  "categories": ["Strategy", "Animals"],
  "mechanics": ["Card Drafting", "Engine Building"],
  "purchasePrice": 65.00,
  "purchaseDate": "2024-02-01T00:00:00.000Z",
  "purchaseLocation": "Local Game Store",
  "notes": "Amazing artwork and gameplay",
  "missingPieces": false
}
```

**Response:**
```json
{
  "message": "Board game added successfully",
  "boardGame": { /* full game object */ }
}
```

### Get Specific Game
**GET** `/boardgames/:id` 🔒

Get detailed information for a specific game.

**Response:**
```json
{
  "_id": "gameId",
  "title": "Wingspan",
  /* ... full game details ... */,
  "user": {
    "_id": "userId",
    "username": "johndoe"
  }
}
```

### Update Game
**PUT** `/boardgames/:id` 🔒

Update an existing game in the collection.

**Request Body:** (partial update supported)
```json
{
  "rating": 10,
  "timesPlayed": 15,
  "lastPlayed": "2024-03-15T00:00:00.000Z",
  "notes": "Still love this game after many plays!"
}
```

**Response:**
```json
{
  "message": "Board game updated successfully", 
  "boardGame": { /* updated game object */ }
}
```

### Delete Game
**DELETE** `/boardgames/:id` 🔒

Remove a game from the collection.

**Response:**
```json
{
  "message": "Board game deleted successfully"
}
```

### Get Collection Statistics
**GET** `/boardgames/stats` 🔒

Get comprehensive statistics about user's collection.

**Response:**
```json
{
  "totalGames": 45,
  "ownedGames": 38,
  "wishlistGames": 7,
  "loanedOutGames": 3,
  "gamesBorrowed": 2,
  "totalTimesPlayed": 156,
  "totalValue": 1250.75,
  "averageRating": 7.8,
  "totalLoansGiven": 12,
  "totalLoansReceived": 8
}
```

### Get Borrowed Games
**GET** `/boardgames/loaned-to-me` 🔒

Get games currently borrowed from friends.

**Response:**
```json
[
  {
    "_id": "gameId",
    "title": "Gloomhaven",
    "isLoanedToMe": true,
    "owner": {
      "_id": "friendId", 
      "firstName": "Jane",
      "lastName": "Smith"
    },
    "loanDate": "2024-03-01T00:00:00.000Z",
    /* ... other game details ... */
  }
]
```

---

## 📤 Loan Management Endpoints

### Loan Game to Friend
**PUT** `/boardgames/:id/loan` 🔒

Loan a game to a registered friend.

**Request Body:**
```json
{
  "friendId": "friendUserId"
}
```

**Response:**
```json
{
  "message": "Game loaned successfully",
  "boardGame": {
    /* game with updated loan info */
    "loanedTo": "friendUserId",
    "loanDate": "2024-03-15T00:00:00.000Z"
  }
}
```

### Return Loaned Game
**PUT** `/boardgames/:id/return` 🔒

Mark a loaned game as returned.

**Response:**
```json
{
  "message": "Game returned successfully",
  "boardGame": {
    /* game with cleared loan info */
    "loanedTo": null,
    "loanDate": null
  }
}
```

### Manual Loan Tracking
**PUT** `/boardgames/:id/loan-manual` 🔒

Track a loan to someone not in the system.

**Request Body:**
```json
{
  "loanedToName": "Bob Johnson"
}
```

**Response:**
```json
{
  "message": "Game loaned successfully", 
  "boardGame": {
    "loanedToName": "Bob Johnson",
    "loanDate": "2024-03-15T00:00:00.000Z",
    "loanedTo": null
  }
}
```

### Return Manual Loan
**PUT** `/boardgames/:id/return-manual` 🔒

Return a manually tracked loan.

**Response:**
```json
{
  "message": "Game returned successfully",
  "boardGame": {
    "loanedToName": null,
    "loanDate": null
  }
}
```

### Loan Expansion
**PUT** `/boardgames/:id/loan-expansion` 🔒

Loan a specific expansion to a friend.

**Request Body:**
```json
{
  "friendId": "friendUserId",
  "expansionId": "expansionObjectId"
}
```

### Return Expansion  
**PUT** `/boardgames/:id/return-expansion` 🔒

Return a loaned expansion.

**Request Body:**
```json
{
  "expansionId": "expansionObjectId"
}
```

### Manual Expansion Loan
**PUT** `/boardgames/:id/loan-expansion-manual` 🔒

Track expansion loan manually.

**Request Body:**
```json
{
  "expansionId": "expansionObjectId",
  "loanedToName": "Bob Johnson"
}
```

### Return Manual Expansion
**PUT** `/boardgames/:id/return-expansion-manual` 🔒

Return manually tracked expansion.

**Request Body:**
```json
{
  "expansionId": "expansionObjectId"
}
```

---

## 👥 Friends Endpoints

### Get Friends List
**GET** `/friends` 🔒

Get list of all accepted friends.

**Response:**
```json
[
  {
    "_id": "friendId",
    "username": "janedoe",
    "firstName": "Jane", 
    "lastName": "Smith",
    "email": "jane@example.com"
  }
]
```

### Get Pending Requests
**GET** `/friends/pending` 🔒

Get friend requests sent to you.

**Response:**
```json
[
  {
    "_id": "requestId",
    "requester": {
      "_id": "userId",
      "username": "bobsmith",
      "firstName": "Bob",
      "lastName": "Smith"
    },
    "status": "pending",
    "createdAt": "2024-03-01T00:00:00.000Z"
  }
]
```

### Get Sent Requests
**GET** `/friends/sent` 🔒

Get friend requests you've sent.

**Response:**
```json
[
  {
    "_id": "requestId", 
    "recipient": {
      "_id": "userId",
      "username": "alicejones",
      "firstName": "Alice",
      "lastName": "Jones"
    },
    "status": "pending",
    "createdAt": "2024-03-01T00:00:00.000Z"
  }
]
```

### Search Users
**GET** `/friends/search` 🔒

Search for users to add as friends.

**Query Parameters:**
- `query` - Search term (username, email, first name, last name)

**Example:**
```
GET /api/friends/search?query=john
```

**Response:**
```json
[
  {
    "_id": "userId",
    "username": "johndoe",
    "firstName": "John",
    "lastName": "Doe", 
    "email": "john@example.com"
  }
]
```

### Send Friend Request
**POST** `/friends/request` 🔒

Send a friend request to another user.

**Request Body:**
```json
{
  "recipientId": "targetUserId"
}
```

**Response:**
```json
{
  "message": "Friend request sent successfully",
  "friendship": {
    "_id": "requestId",
    "requester": "yourUserId",
    "recipient": {
      "_id": "targetUserId",
      "username": "targetUser",
      "firstName": "Target",
      "lastName": "User"
    },
    "status": "pending"
  }
}
```

### Accept Friend Request
**PUT** `/friends/accept/:requestId` 🔒

Accept an incoming friend request.

**Response:**
```json
{
  "message": "Friend request accepted",
  "friendship": {
    "_id": "requestId",
    "status": "accepted",
    "requester": { /* user info */ }
  }
}
```

### Decline Friend Request
**DELETE** `/friends/decline/:requestId` 🔒

Decline an incoming friend request.

**Response:**
```json
{
  "message": "Friend request declined"
}
```

### Remove Friend
**DELETE** `/friends/:friendId` 🔒

Remove someone from your friends list.

**Response:**
```json
{
  "message": "Friend removed successfully"
}
```

### View Friend's Collection
**GET** `/friends/:friendId/collection` 🔒

View a friend's complete game collection.

**Response:**
```json
[
  {
    "_id": "gameId",
    "title": "Azul",
    "status": "Owned",
    "isLoanedToFriend": false, // if this is your game loaned to them
    "user": {
      "_id": "friendId",
      "firstName": "Jane",
      "lastName": "Smith"
    },
    /* ... other game details ... */
  },
  {
    "_id": "yourGameId", 
    "title": "Ticket to Ride",
    "isLoanedToFriend": true, // your game loaned to this friend
    "user": {
      "_id": "yourId",
      "firstName": "Your",
      "lastName": "Name"
    }
  }
]
```

### View Friend's Specific Game
**GET** `/friends/:friendId/games/:gameId` 🔒

Get detailed view of a specific game from friend's collection.

**Response:**
```json
{
  "_id": "gameId",
  "title": "Wingspan",
  "isLoanedToFriend": false, // or true if it's your loaned game
  "user": {
    "_id": "friendId",
    "firstName": "Jane", 
    "lastName": "Smith"
  },
  /* ... complete game details ... */
}
```

### Find Friends Who Own Game
**GET** `/friends/who-owns` 🔒

Find which friends own a specific game.

**Query Parameters:**
- `gameTitle` - Game title to search for

**Response:**
```json
[
  {
    "user": {
      "_id": "friendId",
      "username": "janedoe",
      "firstName": "Jane",
      "lastName": "Smith"
    },
    "games": [
      {
        "title": "Wingspan",
        "status": "Owned",
        "condition": "Good"
      }
    ]
  }
]
```

### Find Friends Who Own Expansion
**GET** `/friends/who-owns-expansion` 🔒

Find friends who own a specific expansion.

**Query Parameters:**
- `gameTitle` - Base game title
- `expansionTitle` - Expansion name

**Response:**
```json
[
  {
    "user": { /* friend info */ },
    "gameTitle": "Wingspan",
    "expansions": [
      {
        "title": "European Expansion",
        "condition": "New",
        "loanedTo": null
      }
    ]
  }
]
```

---

## 🔍 Search Endpoints

### Search BoardGameGeek
**GET** `/search/boardgamegeek` 🔒

Search BoardGameGeek's database for games.

**Query Parameters:**
- `query` - Game title to search for
- `page` - Page number (default: 1)
- `limit` - Results per page (default: 20)

**Example:**
```
GET /api/search/boardgamegeek?query=wingspan&limit=10
```

**Response:**
```json
{
  "games": [
    {
      "bggId": 266192,
      "title": "Wingspan",
      "yearPublished": 2019,
      "minPlayers": 1,
      "maxPlayers": 5,
      "playingTime": 70,
      "minAge": 10,
      "complexity": 2.44,
      "designer": "Elizabeth Hargrave",
      "publisher": "Stonemaier Games",
      "imageUrl": "https://cf.geekdo-images.com/...",
      "thumbnailUrl": "https://cf.geekdo-images.com/...",
      "description": "Wingspan is a competitive...",
      "categories": ["Animals", "Card Game", "Strategy Game"],
      "mechanics": ["Card Drafting", "Dice Rolling", "Engine Building"],
      "relevanceScore": 95.5
    }
  ],
  "totalResults": 1,
  "page": 1,
  "totalPages": 1
}
```

---

## 🚨 Error Responses

### Authentication Errors
```json
{
  "message": "Authentication required",
  "error": "No token provided"
}
```

```json
{
  "message": "Invalid credentials",
  "error": "Email or password incorrect"
}
```

### Validation Errors
```json
{
  "message": "Validation failed",
  "errors": {
    "title": "Title is required",
    "minPlayers": "Min players must be at least 1"
  }
}
```

### Authorization Errors
```json
{
  "message": "Access denied", 
  "error": "You can only view collections of your friends"
}
```

### Not Found Errors
```json
{
  "message": "Resource not found",
  "error": "Board game not found"
}
```

### Server Errors
```json
{
  "message": "Internal server error",
  "error": "Database connection failed"
}
```

---

## 📋 Data Models

### User Model
```typescript
interface User {
  _id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string; // hashed
  createdAt: Date;
}
```

### BoardGame Model
```typescript
interface BoardGame {
  _id: string;
  user: string | User; // ObjectId reference
  
  // Basic Info
  title: string;
  status: 'Owned' | 'Wishlist' | 'Previously Owned' | 'Want to Trade';
  condition: 'New' | 'Like New' | 'Good' | 'Fair' | 'Poor';
  
  // BGG Data
  bggId?: number;
  yearPublished?: number;
  minPlayers?: number;
  maxPlayers?: number; 
  playingTime?: number;
  minAge?: number;
  complexity?: number;
  designer?: string;
  publisher?: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  description?: string;
  categories?: string[];
  mechanics?: string[];
  
  // Personal Data
  rating?: number; // 1-10
  timesPlayed?: number;
  lastPlayed?: Date;
  purchasePrice?: number;
  purchaseDate?: Date;
  purchaseLocation?: string;
  notes?: string;
  missingPieces?: boolean;
  
  // Loan Tracking
  loanedTo?: string | User; // ObjectId reference
  loanedToName?: string; // Manual loan tracking
  loanDate?: Date;
  
  // Expansions
  expansions?: Expansion[];
  
  createdAt: Date;
  updatedAt: Date;
}
```

### Expansion Model
```typescript
interface Expansion {
  _id: string;
  title: string;
  owned: boolean;
  condition?: string;
  bggId?: number;
  yearPublished?: number;
  
  // Loan Tracking
  loanedTo?: string | User;
  loanedToName?: string;
  loanDate?: Date;
}
```

### Friendship Model
```typescript
interface Friendship {
  _id: string;
  requester: string | User; // ObjectId reference
  recipient: string | User; // ObjectId reference  
  status: 'pending' | 'accepted';
  createdAt: Date;
}
```

---

## 🔧 Rate Limiting

- **BGG Search**: 10 requests per minute per user
- **General API**: 100 requests per minute per user  
- **Authentication**: 5 login attempts per minute per IP

## 📊 Pagination

For endpoints that return large datasets:
- Default page size: 20 items
- Maximum page size: 100 items
- Use `page` and `limit` query parameters

---

**API Version:** 1.0  
**Last Updated:** March 2024