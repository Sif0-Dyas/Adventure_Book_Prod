# MongoDB Security Configuration

This document outlines the security features and best practices implemented for MongoDB connections in the Adventure Book application.

## Security Features Implemented

### 1. **Authentication**
- Application-level database authentication using dedicated user credentials
- Separate root credentials for administrative tasks
- **Production requirement**: Authentication is mandatory (enforced at startup)

```env
MONGO_APP_USER=adventure_bookuser
MONGO_APP_PASSWORD=<strong-password>
```

### 2. **Password Encoding**
- Special characters in passwords are automatically URL-encoded
- Prevents authentication failures due to special characters in passwords

### 3. **SSL/TLS Encryption**
- Optional SSL/TLS support for encrypted connections
- Recommended for production environments
- Prevents man-in-the-middle attacks

```env
MONGO_USE_SSL=true
```

### 4. **Connection Pooling**
- **Min Pool Size**: 2 connections (configurable)
- **Max Pool Size**: 10 connections (configurable)
- Prevents connection exhaustion and improves performance

```env
MONGO_MAX_POOL_SIZE=10
MONGO_MIN_POOL_SIZE=2
```

### 5. **Timeout Configurations**
- **Server Selection**: 30 seconds
- **Connection**: 30 seconds
- **Socket Operations**: 45 seconds
- Prevents hanging connections and resource leaks

### 6. **Write Concerns**
- **Production**: `w: 'majority'` - Ensures data is written to majority of replica set members
- **Development**: `w: 1` - Write to primary only
- **Journaling**: Enabled in production for durability

### 7. **Read Preferences**
- Default: `primaryPreferred` - Read from primary, fallback to secondary
- Configurable based on application needs:
  - `primary` - Always read from primary (strongest consistency)
  - `secondary` - Always read from secondary (reduces primary load)
  - `nearest` - Read from nearest node (lowest latency)

```env
MONGO_READ_PREFERENCE=primaryPreferred
```

### 8. **Replica Set Support**
- Optional replica set configuration for high availability
- Automatic failover support

```env
MONGO_REPLICA_SET=rs0
```

### 9. **Network Compression**
- zlib compression enabled (level 6)
- Reduces network bandwidth usage
- Improves performance for distributed deployments

### 10. **Graceful Shutdown**
- SIGINT handler closes MongoDB connections cleanly
- Prevents data corruption and connection leaks
- Ensures all pending operations complete

### 11. **Connection Event Monitoring**
- Logs connection status changes
- Helps with debugging connection issues
- Events monitored:
  - `connected` - Successful connection
  - `error` - Connection errors
  - `disconnected` - Connection lost

### 12. **Credential Protection**
- Credentials are never logged
- Connection strings in logs show `<credentials>` instead of actual values

## Production Deployment Checklist

### Required Steps:

1. **Enable Authentication**
   ```env
   MONGO_APP_USER=<unique-username>
   MONGO_APP_PASSWORD=<strong-password>
   ```

2. **Change Default Passwords**
   - Use strong, randomly generated passwords
   - Minimum 16 characters, mixed case, numbers, special characters
   - Never use default or example passwords

3. **Enable SSL/TLS**
   ```env
   MONGO_USE_SSL=true
   ```

4. **Configure Replica Set** (Recommended)
   ```env
   MONGO_REPLICA_SET=rs0
   ```

5. **Set Environment to Production**
   ```env
   NODE_ENV=production
   ```

### Recommended Steps:

1. **Adjust Connection Pool**
   - Based on application load and server capacity
   - Monitor connection usage and adjust accordingly

2. **Configure Network Access**
   - Use IP whitelisting on MongoDB server
   - Restrict access to application servers only

3. **Regular Backups**
   - Implement automated backup strategy
   - Test restore procedures regularly

4. **Monitoring**
   - Monitor connection pool utilization
   - Set up alerts for connection failures
   - Track slow queries

## Local Development

For local development, minimal configuration is required:

```env
DB_NAME=adventure_book
DB_HOST=localhost
DB_PORT=27017
MONGO_APP_USER=adventure_bookuser
MONGO_APP_PASSWORD=adventure_bookpass
```

Authentication is recommended but not required in development mode.

## Docker Deployment

When using Docker Compose, MongoDB is configured with both root and application users:

```yaml
environment:
  MONGO_INITDB_ROOT_USERNAME: admin
  MONGO_INITDB_ROOT_PASSWORD: changeme-in-production
  MONGO_INITDB_DATABASE: adventure_book
```

The application connects using `MONGO_APP_USER` credentials, not root credentials.

## Troubleshooting

### Authentication Failed
- Verify credentials are correct
- Check `authSource` database name matches
- Ensure user exists in the correct database

### Connection Timeout
- Check network connectivity
- Verify MongoDB is running
- Check firewall rules
- Increase timeout values if needed

### SSL/TLS Errors
- Verify SSL certificates are valid
- Check certificate paths are correct
- Ensure MongoDB is configured for SSL

### Pool Exhausted
- Increase `maxPoolSize`
- Check for connection leaks in application code
- Monitor for slow queries

## Security Best Practices

1. **Never commit credentials** to version control
2. **Use environment variables** for all sensitive configuration
3. **Rotate credentials regularly** (every 90 days recommended)
4. **Use least privilege principle** - Application user should only have access to required databases
5. **Enable audit logging** on MongoDB for compliance
6. **Keep MongoDB updated** to latest stable version
7. **Regular security audits** of database permissions

## References

- [MongoDB Security Checklist](https://docs.mongodb.com/manual/administration/security-checklist/)
- [MongoDB Connection String Options](https://docs.mongodb.com/manual/reference/connection-string/)
- [Mongoose Connection Options](https://mongoosejs.com/docs/connections.html)
