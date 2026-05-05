# Form&Fuel - Implementation Guide

## Overview

This document outlines the changes made to transition from BioForge with Replit Auth to **Form&Fuel** with OTP-based phone authentication.

## Key Changes

### 1. **App Branding**
- Renamed from "BioForge" to "Form&Fuel"
- Updated tagline: "BUILD YOUR BEST SELF"
- Updated tagline description: Optimized for Indian users with focus on yoga, meditation, and traditional wellness

### 2. **Authentication System**

#### Before (Replit OIDC)
- Used Replit's OpenID Connect provider
- Dependency: `@workspace/replit-auth-web`
- OAuth-based flow with external provider

#### After (OTP-based)
- Phone number + OTP verification
- Session-based authentication with localStorage tokens
- Supports forgot password via OTP
- Perfect for Indian users (primarily phone-based)

### 3. **New API Endpoints**

All endpoints at `/api` prefix:

- `POST /otp/send` - Send OTP to phone
  - Request: `{ phone: string }`
  - Response: `{ success: boolean, message: string }`

- `POST /otp/verify` - Verify OTP and create session
  - Request: `{ phone: string, otp: string }`
  - Response: `{ success: boolean, message: string, token: string }`

- `POST /password/forgot` - Initiate password reset
  - Request: `{ phone: string }`
  - Response: `{ success: boolean, message: string }`

- `POST /password/reset` - Reset password with OTP
  - Request: `{ phone: string, otp: string, newPassword: string }`
  - Response: `{ success: boolean, message: string }`

### 4. **Database Schema Updates**

#### Updated `users` table:
```sql
-- OTP Authentication Fields
otp VARCHAR(6)
otp_expiry TIMESTAMP WITH TIME ZONE
otp_attempts INT DEFAULT 0
is_phone_verified BOOLEAN DEFAULT FALSE

-- Forgot Password Fields
forgot_password_token VARCHAR(255)
forgot_password_expiry TIMESTAMP WITH TIME ZONE

-- New Field
phone VARCHAR(20) UNIQUE
```

### 5. **New Pages & Features**

#### Health Insights (`/health-insights`)
- Dynamic health facts and tips
- Categorized by: Nutrition, Fitness, Yoga, Meditation, Wellness
- Auto-refresh every 30 minutes
- Focus on Indian superfoods (turmeric, moringa, millets)
- Yoga asanas and pranayama tips
- Muscle building and fat loss tips

#### Health News (`/health-news`)
- Latest health research and studies
- Categorized by: Research, Fitness, Nutrition, Wellness
- Auto-refresh every 2 hours
- Includes links to full articles
- Focus on Indian health practices validated by science

### 6. **Navigation Updates**

New sidebar menu items:
- Dashboard
- Food Scanner
- Exercises
- My Plan
- **Health Insights** (NEW)
- **Health News** (NEW)

### 7. **Creator Info & Social Links**

Added Footer with:
- **Founder:** Charan Kumar Obulareddy
- **Email:** thecharaninsights@gmail.com
- **Instagram:** @thecharaninsights
- Links to Privacy Policy, Terms of Service, Contact

## Frontend Components

### New Components

1. **OTPLogin** (`src/components/OTPLogin.tsx`)
   - Phone input with OTP verification
   - Forgot password flow
   - Error handling and retry logic

2. **Footer** (`src/components/Footer.tsx`)
   - Branding and feature highlights
   - Social media links
   - Creator information
   - Footer navigation

3. **HealthInsights** (`src/pages/HealthInsights.tsx`)
   - Dynamic health facts display
   - Category filtering
   - Auto-refresh capability

4. **HealthNews** (`src/pages/HealthNews.tsx`)
   - News article cards
   - Category filtering
   - External article links
   - Last updated timestamp

### Modified Components

1. **Layout** (`src/components/Layout.tsx`)
   - Added Health Insights and Health News to navigation
   - Integrated Footer component
   - Removed Replit Auth dependency
   - New logout handler using localStorage

2. **App** (`src/App.tsx`)
   - Replaced Replit Auth with localStorage-based auth
   - Integrated OTPLogin component
   - Added new page routes
   - Simplified authentication flow

## Backend Changes

### New Auth Utilities (`src/lib/auth.ts`)

Added functions:
- `generateOTP()` - Generate 6-digit OTP
- `sendOTPToPhone()` - Send OTP via SMS (TODO: integrate with SMS service)
- `saveOTP()` - Save OTP to database
- `verifyOTP()` - Verify OTP and clear on success

### Updated Auth Routes (`src/routes/auth.ts`)

New POST endpoints:
- `/api/otp/send` - OTP generation and sending
- `/api/otp/verify` - OTP verification and session creation
- `/api/password/forgot` - Password reset initiation
- `/api/password/reset` - Password reset with OTP

## Configuration & Setup

### Database Migration

1. Update the `users` table schema:
```typescript
// Run the following to create migration:
drizzle-kit generate:pg
drizzle-kit migrate
```

2. Or manually create migration:
```sql
ALTER TABLE users ADD COLUMN phone VARCHAR(20) UNIQUE;
ALTER TABLE users ADD COLUMN otp VARCHAR(6);
ALTER TABLE users ADD COLUMN otp_expiry TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ADD COLUMN otp_attempts INT DEFAULT 0;
ALTER TABLE users ADD COLUMN is_phone_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN forgot_password_token VARCHAR(255);
ALTER TABLE users ADD COLUMN forgot_password_expiry TIMESTAMP WITH TIME ZONE;
```

### SMS Service Integration (TODO)

The OTP sending uses a placeholder function. Integrate with:
- **Twilio** - SMS API
- **AWS SNS** - Amazon Simple Notification Service
- **Vonage** - SMS API
- **India-specific:** JustCall, MSG91, FastoSMS

Example Twilio integration:
```typescript
import twilio from 'twilio';

export async function sendOTPToPhone(phone: string, otp: string): Promise<boolean> {
  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  
  try {
    await client.messages.create({
      body: `Your Form&Fuel OTP is: ${otp}. Valid for 10 minutes.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });
    return true;
  } catch (error) {
    console.error('SMS sending failed:', error);
    return false;
  }
}
```

### Environment Variables

Add to `.env`:
```
# SMS Service (example: Twilio)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Or use another SMS provider
SMS_PROVIDER=twilio|sns|vonage|msg91
SMS_API_KEY=your_api_key
SMS_API_SECRET=your_api_secret
```

## Fixing the Login Redirect Issue

The previous redirect issue was caused by:
1. Session not being properly validated
2. Auth state not persisting between page loads
3. OIDC token expiration

**Solution implemented:**
- Token stored in `localStorage` for persistence
- Simplified auth check on app load
- Direct session validation with backend
- No external OIDC provider dependency

## Testing

### Test OTP Flow
1. Navigate to login page
2. Enter phone number (e.g., +919876543210)
3. Check console for OTP (currently logged)
4. Enter OTP in the form
5. Should redirect to dashboard

### Test Forgot Password
1. On login page, click "Forgot password?"
2. Enter phone number
3. Check console for OTP
4. Enter OTP on password reset form
5. Should show success message

### Test Health Pages
1. Navigate to "Health Insights" from sidebar
2. Should see dynamic health facts
3. Test category filtering
4. Check auto-refresh timer
5. Same for "Health News"

## Next Steps

1. **Integrate SMS Service**
   - Choose provider (Twilio recommended)
   - Add API credentials to environment
   - Test OTP delivery

2. **Add Password Hashing**
   - Use bcrypt for password storage
   - Implement secure password reset

3. **Add Indian Payment Integration** (Optional)
   - Razorpay or PayU for premium features
   - Works well with phone-based authentication

4. **Content Management for Dynamic Pages**
   - Create CMS for Health Insights
   - Create news API integration
   - Automated content updates

5. **Analytics & User Insights**
   - Track user engagement
   - Monitor health metrics
   - Personalized recommendations

6. **Push Notifications**
   - Notify about new health insights
   - Workout reminders
   - Meditation suggestions

## Support & Resources

- Health Insights: Focus on Ayurveda, yoga, Indian nutrition
- Health News: Link to AYUSH Ministry, WHO, reputable health sites
- Creator: Charan Kumar Obulareddy (@thecharaninsights)
