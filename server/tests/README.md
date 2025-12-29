# Adventure Book - Test Suite

## Overview
This directory contains comprehensive unit and integration tests for the Adventure Book server.

## Directory Structure
```
tests/
├── unit/              - Unit tests for individual functions/modules
├── integration/       - Integration tests for API endpoints
│   └── helpers/       - Test helpers and utilities
├── fixtures/          - Test data and fixtures
├── setup.js          - Global test setup and utilities
└── README.md         - This file
```

## Running Tests

### All Tests
```bash
npm test
```

### Unit Tests Only
```bash
npm run test:unit
```

### Integration Tests Only
```bash
npm run test:integration
```

### Watch Mode (for development)
```bash
npm run test:watch
```

## Test Coverage

Run tests with coverage report:
```bash
npm test
```

Coverage report will be generated in the `coverage/` directory.

Current coverage thresholds:
- Branches: 50%
- Functions: 50%
- Lines: 50%
- Statements: 50%

## Writing Tests

### Unit Tests
Unit tests should test individual functions or modules in isolation.

Example:
```javascript
const { myFunction } = require('../../utils/myUtil');

describe('myFunction', () => {
    it('should return expected result', () => {
        const result = myFunction('input');
        expect(result).toBe('expected output');
    });
});
```

### Integration Tests
Integration tests should test complete workflows and API endpoints.

Example:
```javascript
const request = require('supertest');
const app = require('../../app');
const dbHelper = require('./helpers/db.helper');

describe('API Endpoint Tests', () => {
    beforeAll(async () => {
        await dbHelper.connect();
    });

    afterEach(async () => {
        await dbHelper.clearDatabase();
    });

    afterAll(async () => {
        await dbHelper.closeDatabase();
    });

    it('should create a resource', async () => {
        const response = await request(app)
            .post('/api/resource')
            .send({ data: 'test' });

        expect(response.status).toBe(201);
    });
});
```

## Test Utilities

Global test helpers are available via `global.testHelpers`:

- `createTestUser(overrides)` - Generate a test user object
- `createTestGame(overrides)` - Generate a test game object
- `waitFor(condition, timeout)` - Wait for async condition

## Best Practices

1. **Isolation**: Each test should be independent
2. **Clean Up**: Always clean up test data after tests
3. **Descriptive Names**: Use clear, descriptive test names
4. **Arrange-Act-Assert**: Follow AAA pattern
5. **Mock External Services**: Don't rely on external APIs
6. **Test Edge Cases**: Include error conditions and edge cases

## CI/CD Integration

Tests run automatically on:
- Pull requests
- Commits to main branch
- Pre-deployment checks

## Troubleshooting

### Tests Hanging
- Check for unclosed database connections
- Ensure async operations complete
- Increase timeout in jest.config.js

### Database Errors
- Ensure MongoDB Memory Server is installed
- Check for port conflicts
- Verify test database cleanup

### Coverage Not Updating
- Delete coverage directory
- Run tests with `--no-cache` flag
