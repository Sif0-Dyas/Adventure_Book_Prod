# BoardGameGeek API Authentication Issue

## Status: BROKEN (as of 2025-10-30)

The BoardGameGeek XML API2 has recently implemented authentication requirements that are breaking the game search functionality.

## Symptoms

- BGG search returns 401 Unauthorized error
- Error message: "Request failed with status code 401"
- API response headers show: `WWW-Authenticate: Bearer realm="xml api"`

## Investigation

### API Test Results

```bash
curl -I "https://boardgamegeek.com/xmlapi2/search?query=catan&type=boardgame"
```

Returns:
```
HTTP/2 401
www-authenticate: Bearer realm="xml api"
```

### What Changed

Board Game Geek has added Bearer token authentication to their XML API2, which previously did not require authentication for basic search operations.

### Timeline

- **Before**: BGG XML API2 was publicly accessible, no authentication required
- **2025-10-30**: API now returns 401, requires Bearer authentication
- **Current**: No public documentation on obtaining Bearer tokens

## Impact

### Affected Features
- ❌ Search BoardGameGeek for games
- ❌ Import game details from BGG
- ❌ Search for expansions
- ✅ Manual game entry (still works)
- ✅ Collection management (still works)
- ✅ All other features (still work)

### User Experience
When trying to search for games on BGG, users will see:
- "Failed to search BoardGameGeek: Request failed with status code 401"
- Empty search results
- Need to manually enter all game information

## Possible Solutions

### 1. Wait for BGG (Recommended for now)
This may be temporary maintenance or a misconfiguration. BGG may:
- Revert the authentication requirement
- Publish documentation on obtaining API keys
- Provide a developer portal for API access

**Timeline**: Unknown (could be hours to weeks)

### 2. Implement BGG Authentication
If BGG publishes documentation:
- Register for BGG API key/token
- Implement OAuth or API key authentication
- Update axios instance with authentication headers

**Requirements**:
- Wait for official BGG API documentation
- Possibly require users to have BGG accounts
- Store API keys securely

### 3. Use Alternative Data Sources
Other board game APIs/databases:
- **Tabletop Buddy API** - Alternative game database
- **Manual CSV import** - Users import their own data
- **Scrape public BGG pages** - More fragile, against TOS

**Effort**: Medium to High

### 4. Implement BGG Session-Based Auth
Based on StackOverflow findings, BGG uses cookie-based authentication:

```javascript
// POST to login API
POST https://boardgamegeek.com/login/api/v1
Body: { username: "user", password: "pass" }
// Returns SessionID cookies

// Use cookies in subsequent requests
GET https://boardgamegeek.com/xmlapi2/search?query=catan
Cookies: SessionID=...
```

**Pros**: Might work
**Cons**: Requires BGG account credentials, security concerns

## Current Workaround

Users can still use the application by manually entering game information:

1. Navigate to "Add Game" page
2. Scroll past the BGG search section
3. Fill in manual game entry form:
   - Title
   - Publisher
   - Designer
   - Year Published
   - Player counts
   - Playing time
   - etc.

## Code Locations

### BGG Service
- **File**: `server/services/bggSearchService.js`
- **Lines**: 1-1013
- **Axios Instance**: Lines 7-18
- **Search Method**: Lines 43-259

### BGG Routes
- **File**: `server/routes/bgg.routes.js`
- **Search Endpoint**: Lines 7-33
- **Expansion Search**: Lines 36-64

### Error Handling
Currently catching the error and returning:
```javascript
{
  success: false,
  error: 'Failed to search BoardGameGeek: Request failed with status code 401'
}
```

## Next Steps

### Immediate (Development)
1. ✅ Document the issue
2. ⏳ Monitor BGG forums for updates
3. ⏳ Test API daily to see if authentication is removed
4. ⏳ Check BGG developer guild for announcements

### Short-term (if issue persists)
1. Add prominent notice in UI about BGG search being temporarily unavailable
2. Improve manual entry UX with better form design
3. Add CSV import feature for bulk game additions

### Long-term (if authentication stays)
1. Wait for official BGG API documentation
2. Implement proper authentication flow
3. Consider alternative APIs as backup
4. Add caching layer to reduce API calls

## Resources

- **BGG XML API2 Wiki**: https://boardgamegeek.com/wiki/page/BGG_XML_API2
- **BGG API Guild**: https://boardgamegeek.com/guild/1229
- **BGG Terms of Use**: https://boardgamegeek.com/xmlapi/terms
- **Related SO Issue**: https://stackoverflow.com/questions/79784533/

## Monitoring

Check API status daily:
```bash
curl -I "https://boardgamegeek.com/xmlapi2/search?query=test&type=boardgame"
```

If returns `HTTP/2 200`, the API is working again.

---

**Last Updated**: 2025-10-30
**Status**: Broken - BGG API requires authentication
**ETA for Fix**: Unknown - depends on BGG
