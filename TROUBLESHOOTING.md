# Admin Panel Troubleshooting Guide

## Issues Identified

### 1. HTTP 403 Forbidden Errors
- **Problem**: Dashboard stats API returning 403 errors
- **Symptoms**: All dashboard statistics showing "0", console filled with 403 errors
- **Root Cause**: Authentication token issues or server-side access control

### 2. Content Security Policy (CSP) Issues
- **Problem**: Browser blocking eval() usage
- **Symptoms**: CSP warnings in console
- **Root Cause**: Browser security policies

### 3. Accessibility Issues
- **Problem**: Form label associations incorrect
- **Symptoms**: Browser warnings about label for attributes
- **Root Cause**: HTML form structure issues

## Solutions Applied

### 1. Enhanced Error Handling
- Added comprehensive logging for authentication requests
- Improved error messages and debugging information
- Added fallback mechanisms for failed API calls

### 2. Content Security Policy Headers
- Added CSP headers to server to allow necessary resources
- Configured to allow CDN resources and inline scripts
- Added 'unsafe-eval' for compatibility

### 3. Authentication Debugging
- Added detailed console logging for token verification
- Enhanced error handling for 401/403 responses
- Added automatic redirect to login on authentication failures

## Testing Steps

### Step 1: Check Server Status
1. Ensure the Node.js server is running on port 3001
2. Check server console for any error messages
3. Verify database connection is working

### Step 2: Test Authentication
1. Open admin panel in browser
2. Open Developer Tools (F12)
3. Go to Console tab
4. Look for authentication debug messages
5. Check if auth token is present in localStorage

### Step 3: Test API Endpoints
1. In browser console, run: `copy(testAuth())`
2. Check console output for API response details
3. Verify token is being sent correctly
4. Check server logs for incoming requests

### Step 4: Check Network Tab
1. In Developer Tools, go to Network tab
2. Refresh the admin panel
3. Look for failed requests (red entries)
4. Check request headers and response status

## Common Issues and Fixes

### Issue: "No auth token found"
**Fix**: Clear browser data and login again
1. Clear localStorage: `localStorage.clear()`
2. Refresh page
3. Login with admin credentials

### Issue: "Network error - check if server is running"
**Fix**: Start the server
1. Open terminal in project directory
2. Run: `node server.js`
3. Verify server starts without errors

### Issue: "Token invalid or expired"
**Fix**: Re-authenticate
1. Logout and login again
2. Check if JWT_SECRET matches between client and server
3. Verify token expiration settings

### Issue: CORS errors
**Fix**: Check server CORS configuration
1. Verify server.js CORS settings
2. Check if client and server are on same origin
3. Ensure proper headers are set

## Environment-Specific Issues

### Different PC Behavior
If admin panel works on one PC but not another:

1. **Browser Differences**
   - Check browser version and updates
   - Disable browser extensions temporarily
   - Try different browser (Chrome, Firefox, Edge)

2. **Network/Firewall**
   - Check if firewall blocks localhost:3001
   - Verify network configuration
   - Try accessing server directly: http://localhost:3001

3. **Local Storage Issues**
   - Clear browser data and cookies
   - Check if localStorage is enabled
   - Try incognito/private browsing mode

## Debug Commands

### Console Commands
```javascript
// Check authentication status
console.log('Token:', localStorage.getItem('authToken'));
console.log('Logged In:', localStorage.getItem('adminLoggedIn'));

// Test API manually
fetch('/api/profile', {
    headers: { 'Authorization': 'Bearer ' + localStorage.getItem('authToken') }
}).then(r => console.log(r.status));

// Clear authentication
localStorage.clear();
```

### Server Commands
```bash
# Start server
node server.js

# Check server logs
# Look for authentication debug messages

# Test server directly
curl http://localhost:3001/api/profile
```

## Prevention

1. **Regular Token Refresh**: Implement token refresh mechanism
2. **Error Monitoring**: Add server-side error logging
3. **Health Checks**: Add API health check endpoints
4. **User Feedback**: Show clear error messages to users

## Support

If issues persist:
1. Check server console for detailed error logs
2. Verify database integrity
3. Test with fresh browser session
4. Check system requirements and dependencies
