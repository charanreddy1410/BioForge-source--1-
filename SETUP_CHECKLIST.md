# Form&Fuel - Quick Setup Checklist

## Immediate Setup (Do this first)

### 1. Database Setup
- [ ] Run migration file: `lib/db/migrations/0001_add_otp_auth.sql`
  ```bash
  psql -U your_user -d your_db < lib/db/migrations/0001_add_otp_auth.sql
  ```
- [ ] Verify schema changes:
  ```sql
  \d users;  -- in psql
  ```

### 2. SMS Service Integration
Choose ONE and configure:

**Option A: Twilio (Recommended)**
```bash
npm install twilio
```
Add to `.env`:
```
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE_NUMBER=+1234567890
```

**Option B: AWS SNS**
```bash
npm install @aws-sdk/client-sns
```
Add to `.env`:
```
AWS_REGION=ap-south-1
AWS_SNS_SENDER_ID=FormFuel
```

**Option C: MSG91 (India)**
```bash
npm install axios
```
Add to `.env`:
```
MSG91_AUTH_KEY=your_key
MSG91_ROUTE=your_route
```

Then update `sendOTPToPhone()` in `artifacts/api-server/src/lib/auth.ts`

### 3. Install Password Hashing
```bash
npm install bcryptjs
# or
npm install argon2
```

### 4. Environment Variables
Create `.env` file with:
```
# Database
DATABASE_URL=postgresql://user:password@host:5432/db

# SMS Service (choose one)
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=...

# App Settings
NODE_ENV=production
PORT=3000
BASE_URL=https://yourdomain.com
```

### 5. Restart Services
```bash
# Stop the running app
# Rebuild
npm run build

# Start backend
npm run start:server

# Start frontend (in another terminal)
npm run dev:client
```

## Testing Checklist

### OTP Login Flow
- [ ] Navigate to app (should see OTP login)
- [ ] Enter phone number (e.g., +919876543210)
- [ ] Click "Send OTP"
- [ ] Check SMS or console for OTP
- [ ] Enter OTP and click "Verify & Login"
- [ ] Should redirect to dashboard
- [ ] Check localStorage for authToken
- [ ] Reload page - should stay logged in

### Forgot Password Flow
- [ ] On login page, click "Forgot password?"
- [ ] Enter phone number
- [ ] Check SMS or console for OTP
- [ ] Click "Send Reset OTP"
- [ ] Enter new password and OTP
- [ ] Should show success message

### New Features
- [ ] Health Insights page loads
- [ ] Health Insights category filtering works
- [ ] Health News page loads
- [ ] Health News category filtering works
- [ ] Footer displays correctly
- [ ] Creator info visible in footer
- [ ] Social links clickable

### Mobile Responsiveness
- [ ] Sidebar collapses on mobile
- [ ] Mobile menu button works
- [ ] OTP input displays well on mobile
- [ ] All pages responsive

## Debugging Checklist

### If OTP isn't sending:
- [ ] Check SMS provider credentials in `.env`
- [ ] Check `sendOTPToPhone()` implementation
- [ ] Check server logs for errors
- [ ] Test SMS provider API directly

### If login keeps redirecting:
- [ ] Check `localStorage.getItem('authToken')`
- [ ] Check auth token format
- [ ] Clear localStorage and try again
- [ ] Check `/api/auth/user` endpoint

### If Health pages don't load:
- [ ] Check browser console for errors
- [ ] Verify routes in `App.tsx`
- [ ] Ensure pages are imported correctly

### If database issues:
- [ ] Run migration again
- [ ] Check PG connection string
- [ ] Verify table schema: `\d users;`

## Performance Tips

1. **Optimize Images**
   - Compress health insight images
   - Use WebP format where possible
   - Lazy load health news images

2. **Cache API Responses**
   - Health Insights: 30 minutes
   - Health News: 2 hours
   - Profile: 5 minutes

3. **Monitor Performance**
   - Check lighthouse scores
   - Monitor database query times
   - Track OTP sending delays

## Deployment Checklist

Before going to production:
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS only
- [ ] Set secure cookie flags
- [ ] Configure CORS properly
- [ ] Add rate limiting
- [ ] Set up monitoring/logging
- [ ] Enable database backups
- [ ] Test all auth flows
- [ ] Load test OTP endpoints
- [ ] Test SMS delivery SLA

## Useful Commands

```bash
# Check migration status
drizzle-kit check:pg

# Generate schema
drizzle-kit generate:pg

# View logs
tail -f logs/app.log

# Test API endpoint
curl -X POST http://localhost:3000/api/otp/send \
  -H "Content-Type: application/json" \
  -d '{"phone":"+919876543210"}'

# Check database
psql -U user -d database -c "SELECT id, phone, is_phone_verified FROM users;"
```

## Support Contact

Having issues? Contact:
- **Email:** thecharaninsights@gmail.com
- **Instagram:** @thecharaninsights

---

✅ **Setup completed! Ready for production after SMS integration and testing.**
