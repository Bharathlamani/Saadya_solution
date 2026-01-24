# 2FA Quick Start & Testing Guide

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- Python 3.8+
- Node.js 14+
- An authenticator app installed (optional for basic testing)

### Step 1: Backend Setup (Terminal 1)

```bash
# Navigate to backend
cd backend

# Install dependencies (if not already done)
pip install -r ../requirements.txt

# Start the server
python main.py
```

Expected output:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
```

### Step 2: Frontend Setup (Terminal 2)

```bash
# Navigate to frontend
cd frontend

# Install dependencies (if not already done)
npm install

# Start development server
npm start
```

Expected output:
```
Compiled successfully!
You can now view the app in the browser.
```

### Step 3: Open in Browser

```
http://localhost:3000
```

## 🧪 Testing 2FA

### Test 1: Register New Admin Without 2FA

1. Click **Register** tab
2. Enter:
   - Name: `Test Admin`
   - Email: `test@example.com`
   - Password: `password123`
3. Click **Register**
4. ✅ Dashboard should load
5. Click **Security Settings** tab
6. ✅ Should show "DISABLED" status

### Test 2: Setup & Enable 2FA

#### Option A: With Authenticator App (Recommended)

1. From Security Settings, click **Enable 2FA**
2. Enter email: `test@example.com`
3. Click **Next**
4. Open authenticator app (Google Authenticator, Authy, etc.)
5. Scan QR code
6. Enter 6-digit code from app
7. Click **Enable 2FA**
8. ✅ Should return to dashboard with 2FA enabled

#### Option B: Without Authenticator App (Testing)

1. From Security Settings, click **Enable 2FA**
2. Enter email: `test@example.com`
3. Click **Next**
4. Copy the **manual entry key** (e.g., `JBSWY3DPEBLW64TMMQ======`)
5. Generate code using Python (Terminal 3):

```python
import pyotp
secret = "JBSWY3DPEBLW64TMMQ======"
totp = pyotp.TOTP(secret)
print(totp.now())  # Shows current 6-digit code
```

6. Enter the code shown
7. Click **Enable 2FA**
8. ✅ Should return to dashboard with 2FA enabled

### Test 3: Login with 2FA

1. Logout (click **Logout** in dashboard)
2. Try to login as `test@example.com` / `password123`
3. ✅ Should redirect to 2FA verification screen
4. Enter 6-digit code (from authenticator or Python script)
5. ✅ Should grant dashboard access

### Test 4: Disable 2FA

1. In Security Settings, click **Disable 2FA**
2. Confirm dialog
3. ✅ Status should change to "DISABLED"
4. Logout and login again
5. ✅ Should NOT ask for 2FA code this time

## 🔧 API Testing with Postman

### Setup Postman

1. Install Postman (https://www.postman.com/downloads/)
2. Create new collection: "2FA Testing"
3. Set base URL: `http://localhost:8000/api`

### Test Endpoint 1: Setup 2FA

```
GET /admin/2fa/setup?email=test@example.com

Headers:
  Content-Type: application/json

Response:
{
  "secret": "JBSWY3DPEBLW64TMMQ======",
  "qr_code": "data:image/png;base64,...",
  "manual_entry_key": "JBSWY3DPEBLW64TMMQ======"
}
```

### Test Endpoint 2: Enable 2FA

```
GET /admin/2fa/enable?email=test@example.com&secret=JBSWY3DPEBLW64TMMQ======&code=123456

Response:
{
  "message": "2FA enabled successfully"
}
```

### Test Endpoint 3: Verify 2FA

```
POST /admin/2fa/verify

Body:
{
  "email": "test@example.com",
  "code": "123456"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "admin": {
    "email": "test@example.com",
    "name": "Test Admin",
    "two_fa_enabled": true
  }
}
```

### Test Endpoint 4: Disable 2FA

```
POST /admin/2fa/disable?email=test@example.com

Response:
{
  "message": "2FA disabled successfully"
}
```

## 🐛 Debugging

### Backend Logs

Check terminal where backend is running:

```
INFO:     POST /api/admin/login
INFO:     2FA setup requested for: test@example.com
ERROR:    2FA setup error: [error message]
```

### Frontend Console

Open browser DevTools (F12) → Console tab:

```javascript
// Check localStorage
localStorage.getItem("admin_2fa_enabled")  // Should be "true" or "false"
localStorage.getItem("admin_email")         // Should show email
```

### Common Issues

**Issue: "QR code not generated"**
- Check backend console for errors
- Verify `pyotp` and `qrcode` are installed:
  ```bash
  pip list | grep -E "pyotp|qrcode"
  ```

**Issue: "Invalid code error"**
- Verify you're using the current 30-second code
- Check system time is correct
- Try code from previous 30-second window (time tolerance: ±1)

**Issue: "CORS error in browser"**
- Backend CORS should be configured in `main.py`
- Check if backend is running on correct port (8000)

**Issue: "Database fields not created"**
- Delete database and restart backend (will auto-create)
- Or manually add columns (see TWO_FA_SETUP.md)

## 📊 Test Coverage Checklist

### Backend Tests
- [ ] Can generate QR code for valid email
- [ ] Can enable 2FA with valid code
- [ ] Rejects invalid code
- [ ] Can disable 2FA
- [ ] Can verify code during login
- [ ] Accepts codes within time window tolerance (±1)
- [ ] Rejects expired codes
- [ ] Handles invalid email gracefully
- [ ] Returns proper error messages

### Frontend Tests
- [ ] Setup page displays all 3 steps
- [ ] QR code renders correctly
- [ ] Manual key is displayed and copyable
- [ ] Code input auto-formats to 6 digits
- [ ] Verify button disabled until 6 digits entered
- [ ] 2FA login page accessible from AdminLogin
- [ ] Security settings tab shows correct status
- [ ] Enable/disable buttons work
- [ ] Confirmation dialogs appear when needed
- [ ] Toast notifications display errors/success

### Integration Tests
- [ ] Fresh user has 2FA disabled
- [ ] Can complete full setup flow
- [ ] Login flow redirects to 2FA when enabled
- [ ] After disabling, login doesn't require 2FA
- [ ] Multiple users have independent 2FA status
- [ ] Data persists after page refresh

## 📈 Performance Testing

### Code Generation Speed
Expected: < 1ms per code

```python
import time
import pyotp

secret = "JBSWY3DPEBLW64TMMQ======"
totp = pyotp.TOTP(secret)

start = time.time()
for _ in range(1000):
    code = totp.now()
elapsed = time.time() - start

print(f"1000 codes in {elapsed:.3f}s = {elapsed/1000*1000:.3f}ms per code")
```

### QR Code Generation Speed
Expected: < 100ms per QR code

```python
import time
import qrcode

start = time.time()
for _ in range(10):
    qr = qrcode.make("https://example.com/verify")
elapsed = time.time() - start

print(f"10 QR codes in {elapsed:.3f}s = {elapsed/10*1000:.1f}ms per QR")
```

## 🔐 Security Testing

### Code Replay Prevention
2FA codes are time-based and expire:
- Each code valid for ~30 seconds
- Time window: ±1 (total 90 seconds max)
- After expiration: code is invalid

Test:
```python
import pyotp
import time

secret = "JBSWY3DPEBLW64TMMQ======"
totp = pyotp.TOTP(secret)

code = totp.now()
print(f"Current code: {code}")
time.sleep(65)  # Wait past 30-second expiration
code2 = totp.now()
print(f"After 65s: {code2}")
# If different, good! (prevents replay)
```

### Secret Storage
Verify secrets are stored securely:
- ✅ Stored in database (not in localStorage)
- ✅ Displayed only during setup
- ✅ Never transmitted in plain API responses
- ✅ Not logged to browser console

## 📝 Test Results Template

When testing, use this template to record results:

```markdown
## Test Session: [Date/Time]

### Setup
- Backend: Running ✓
- Frontend: Running ✓
- Database: Connected ✓

### Tests Passed
- [ ] Register without 2FA
- [ ] Enable 2FA
- [ ] Login with 2FA code
- [ ] Disable 2FA
- [ ] Login without 2FA after disable

### Issues Found
(None if all tests passed)

### Performance
- QR generation: ___ ms
- Code verification: ___ ms
- Page load time: ___ s

### Browser/OS
- OS: [e.g., Windows 10]
- Browser: [e.g., Chrome 120]
- Backend Python: [e.g., 3.9.10]
```

## 🎯 Next Steps

After testing completes:

1. **Deploy Backend**
   - Push to production server
   - Run database migrations
   - Set environment variables

2. **Deploy Frontend**
   - Build: `npm run build`
   - Deploy to hosting service
   - Update API endpoint in `.env`

3. **Announce to Users**
   - Send email with setup instructions
   - Provide authenticator app recommendations
   - Include support contact info

4. **Monitor**
   - Watch error logs for issues
   - Collect user feedback
   - Plan for backup codes feature

---

**Questions or Issues?** Check `TWO_FA_SETUP.md` for detailed documentation.
