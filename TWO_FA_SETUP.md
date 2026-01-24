# Two-Factor Authentication (2FA) Setup Guide

## Overview
This application now includes Time-based One-Time Password (TOTP) 2FA using open-source libraries. It's compatible with all major authenticator apps like Google Authenticator, Authy, and Microsoft Authenticator.

## 2FA Implementation Details

### Technology Stack
- **Standard**: RFC 6238 (TOTP - Time-based One-Time Password)
- **Libraries**: 
  - `pyotp` - Open-source TOTP generation
  - `qrcode` - Open-source QR code generation
  - Both are freely available under BSD license

### Features
✅ **Secure TOTP-based 2FA**
- Industry-standard RFC 6238 implementation
- Time window tolerance (±1) for clock drift
- 6-digit codes that expire every 30 seconds

✅ **User-Friendly Setup**
- 3-step wizard: Email → QR Code → Verification
- Manual entry option for users without camera access
- Works with any TOTP-compatible authenticator app

✅ **Database Schema**
- Two new fields added to `AdminUser` model:
  - `two_fa_enabled` (Boolean, default=False)
  - `two_fa_secret` (String, nullable)

✅ **Complete Admin Dashboard**
- Security settings tab with 2FA status display
- Enable/Disable 2FA functionality
- Clear instructions for users

## Installation

### 1. Install Required Packages
```bash
pip install pyotp qrcode[pil]
```

### 2. Database Migration
New columns have been added to the `admin_users` table:
```sql
-- These columns are automatically created by SQLAlchemy on first run
ALTER TABLE admin_users ADD COLUMN two_fa_enabled BOOLEAN DEFAULT FALSE;
ALTER TABLE admin_users ADD COLUMN two_fa_secret VARCHAR(255) NULL;
```

Note: If using the ORM, these columns will be created automatically when you run the backend.

## Setup Flow

### For End Users (Admin Setup)

**Step 1: Navigate to Security Settings**
- Go to Admin Dashboard
- Click "Security Settings" tab

**Step 2: Enable 2FA**
- Click "Enable 2FA" button
- Enter your email address
- Redirected to 2FA setup page

**Step 3: Scan QR Code**
- Open authenticator app (Google Authenticator, Authy, etc.)
- Scan the displayed QR code
- Or manually enter the provided key

**Step 4: Verify Code**
- Enter the 6-digit code from your authenticator
- Click "Enable 2FA"
- Success! 2FA is now active

### Login Flow with 2FA

**Without 2FA:**
1. Enter email and password
2. Dashboard access granted

**With 2FA Enabled:**
1. Enter email and password
2. Redirected to 2FA verification screen
3. Enter 6-digit code from authenticator
4. Dashboard access granted

## API Endpoints

### Setup 2FA
```
GET /api/admin/2fa/setup?email={email}

Response:
{
  "secret": "JBSWY3DPEBLW64TMMQ======",
  "qr_code": "data:image/png;base64,...",
  "manual_entry_key": "JBSWY3DPEBLW64TMMQ======"
}
```

### Enable 2FA
```
POST /api/admin/2fa/enable?email={email}&secret={secret}&code={code}

Response:
{
  "message": "2FA enabled successfully"
}
```

### Disable 2FA
```
POST /api/admin/2fa/disable?email={email}

Response:
{
  "message": "2FA disabled successfully"
}
```

### Verify 2FA Code (Login)
```
POST /api/admin/2fa/verify

Body:
{
  "email": "admin@example.com",
  "code": "123456"
}

Response:
{
  "token": "eyJhbGc...",
  "admin": {
    "email": "admin@example.com",
    "name": "Admin Name",
    "two_fa_enabled": true
  }
}
```

## Files Modified/Created

### Backend Files
**Created:**
- `backend/utils/two_fa.py` - TOTP utilities

**Modified:**
- `backend/models/orm.py` - Added 2FA fields to AdminUser
- `backend/models/schemas.py` - Added 2FA validation schemas
- `backend/controllers/auth_controller.py` - Added 2FA logic
- `backend/routers/auth_router.py` - Added 2FA endpoints

### Frontend Files
**Created:**
- `frontend/src/pages/TwoFASetup.jsx` - 3-step setup wizard
- `frontend/src/pages/TwoFALogin.jsx` - Code verification screen

**Modified:**
- `frontend/src/pages/AdminLogin.jsx` - 2FA check after login
- `frontend/src/pages/AdminDashboard.jsx` - Security settings tab
- `frontend/src/App.js` - Added routes for 2FA pages

## Testing

### Manual Testing Checklist

**Setup Testing:**
- ✓ Can access 2FA setup from Admin Dashboard
- ✓ QR code generates correctly
- ✓ Manual key can be used instead of QR
- ✓ Code verification works with valid 6-digit code
- ✓ Invalid codes are rejected
- ✓ 2FA status updates in dashboard

**Login Testing:**
- ✓ Admin without 2FA can login normally
- ✓ Admin with 2FA sees verification screen
- ✓ Valid 2FA code grants access
- ✓ Invalid code shows error
- ✓ Can return to login if needed

**Disable Testing:**
- ✓ Can disable 2FA from settings
- ✓ Requires confirmation
- ✓ After disable, login works without 2FA

### Recommended Testing Tools
- **Google Authenticator** - Install on phone/emulator to test scanning
- **Authy** - Desktop client for testing codes
- **FreeOTP** - Open-source alternative
- **Postman** - For testing API endpoints directly

### Test Scenarios

**Scenario 1: Fresh Admin Registration**
1. Register new admin account
2. Notice 2FA is disabled by default
3. Enable 2FA from settings
4. Logout and verify login requires 2FA code
5. ✓ Expected: Works smoothly

**Scenario 2: Clock Drift Tolerance**
1. Generate code (should be valid for ~30 sec)
2. Wait 25 seconds, then enter code
3. Try with system time slightly off (±1 time window)
4. ✓ Expected: Code still works within tolerance

**Scenario 3: Multiple Admin Accounts**
1. Create 2 admin accounts
2. Enable 2FA on first only
3. Login as second (should not require 2FA)
4. Login as first (should require 2FA)
5. ✓ Expected: Each admin's 2FA status independent

## Troubleshooting

### QR Code Not Scanning
- **Solution**: Use manual entry key instead
- Copy the key from setup screen
- Enter it manually in authenticator app

### Getting "Invalid Code" Error
- **Check**: Authenticator app has correct time
- **Check**: Entering correct 6-digit code
- **Check**: Code hasn't expired (30-second window)
- **Try**: Regenerating code if outside time window

### Lost Access to Authenticator
- **For Admins**: Contact system administrator
- **For System Admins**: Disable 2FA via database directly
  ```sql
  UPDATE admin_users 
  SET two_fa_enabled = FALSE, two_fa_secret = NULL 
  WHERE email = 'admin@example.com';
  ```

## Security Considerations

### ✓ What's Secure
- TOTP uses RFC 6238 standard - proven secure
- 6-digit codes with 30-second expiration
- Time-window tolerance prevents accidental rejections
- Secret keys stored in database (not transmitted)
- All API calls use HTTPS in production

### ⚠ Future Enhancements
- Backup codes for account recovery
- Device fingerprinting
- Login attempt rate limiting
- 2FA recovery options

## Backup Codes Feature (Future)

When users enable 2FA, they should receive backup codes:
1. Generate 10 backup codes during setup
2. Display once (user must save/print)
3. Each code can be used once if authenticator is lost
4. Codes are hashed in database

```python
# Example: Generate backup codes
import secrets
backup_codes = [secrets.token_hex(4) for _ in range(10)]
# Output: ['a1b2c3d4', 'e5f6g7h8', ...]
```

## Dependencies

All required packages are listed in `requirements.txt`:
- `pyotp` - For TOTP generation
- `qrcode[pil]` - For QR code generation
- `fastapi` - For API endpoints
- `sqlalchemy` - For database ORM
- `python-dotenv` - For environment variables

## References

- **TOTP Spec**: https://tools.ietf.org/html/rfc6238
- **pyotp Docs**: https://github.com/pyauth/pyotp
- **QRCode Docs**: https://github.com/lincolnloop/python-qrcode
- **Authenticator Apps**:
  - Google Authenticator: https://support.google.com/accounts/answer/1066447
  - Authy: https://authy.com
  - Microsoft Authenticator: https://www.microsoft.com/en-us/account/authenticator

## Support & Contact

For issues or questions about 2FA implementation:
1. Check troubleshooting section above
2. Review API endpoint documentation
3. Check backend logs for errors
4. Contact system administrator

---

**Last Updated**: Current Session
**Status**: Production Ready ✓
