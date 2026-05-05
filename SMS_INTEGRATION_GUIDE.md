# SMS Service Integration Guide

## Overview
The OTP system requires an SMS service to send verification codes to users' phones. This guide shows how to integrate popular SMS providers.

## Option 1: Twilio (Recommended for Global & India)

### Setup

1. **Create Twilio Account**
   - Visit https://www.twilio.com
   - Sign up and verify your account
   - Get your Account SID and Auth Token from dashboard

2. **Install Twilio SDK**
   ```bash
   npm install twilio
   ```

3. **Add Environment Variables** to `.env`
   ```
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token_here
   TWILIO_PHONE_NUMBER=+1234567890  # Your Twilio phone number
   ```

4. **Update `sendOTPToPhone()` in `src/lib/auth.ts`**
   ```typescript
   import twilio from 'twilio';

   export async function sendOTPToPhone(phone: string, otp: string): Promise<boolean> {
     try {
       const accountSid = process.env.TWILIO_ACCOUNT_SID;
       const authToken = process.env.TWILIO_AUTH_TOKEN;
       const fromPhone = process.env.TWILIO_PHONE_NUMBER;

       if (!accountSid || !authToken || !fromPhone) {
         console.error('Twilio credentials not configured');
         return false;
       }

       const client = twilio(accountSid, authToken);

       await client.messages.create({
         body: `Your Form&Fuel OTP is: ${otp}. Valid for 10 minutes. Do not share this code.`,
         from: fromPhone,
         to: phone,
       });

       return true;
     } catch (error) {
       console.error('Failed to send OTP via Twilio:', error);
       return false;
     }
   }
   ```

### Testing
```bash
# Send test SMS
npm run dev:server
# Navigate to login and test OTP sending
# Check Twilio console for delivery status
```

---

## Option 2: AWS SNS (Amazon Simple Notification Service)

### Setup

1. **Create AWS Account**
   - Visit https://aws.amazon.com
   - Create SNS service
   - Note Region (e.g., ap-south-1 for India)

2. **Install AWS SDK**
   ```bash
   npm install @aws-sdk/client-sns
   ```

3. **Add Environment Variables** to `.env`
   ```
   AWS_REGION=ap-south-1
   AWS_ACCESS_KEY_ID=your_access_key
   AWS_SECRET_ACCESS_KEY=your_secret_key
   AWS_SNS_SENDER_ID=FormFuel  # Your sender ID
   ```

4. **Update `sendOTPToPhone()` in `src/lib/auth.ts`**
   ```typescript
   import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';

   const snsClient = new SNSClient({ region: process.env.AWS_REGION });

   export async function sendOTPToPhone(phone: string, otp: string): Promise<boolean> {
     try {
       const params = {
         Message: `Your Form&Fuel OTP is: ${otp}. Valid for 10 minutes. Do not share this code.`,
         PhoneNumber: phone,
         MessageAttributes: {
           'AWS.SNS.SMS.SenderID': {
             DataType: 'String',
             StringValue: process.env.AWS_SNS_SENDER_ID || 'FormFuel',
           },
           'AWS.SNS.SMS.SMSType': {
             DataType: 'String',
             StringValue: 'Transactional',
           },
         },
       };

       const command = new PublishCommand(params);
       await snsClient.send(command);

       return true;
     } catch (error) {
       console.error('Failed to send OTP via AWS SNS:', error);
       return false;
     }
   }
   ```

---

## Option 3: MSG91 (India-Specific)

### Setup

1. **Create MSG91 Account**
   - Visit https://www.msg91.com
   - Sign up and get API key
   - Note your Route ID

2. **Install HTTP Client** (if not already installed)
   ```bash
   npm install axios
   ```

3. **Add Environment Variables** to `.env`
   ```
   MSG91_AUTH_KEY=your_auth_key_here
   MSG91_ROUTE=your_route_id
   MSG91_SENDER_ID=FormFuel
   ```

4. **Update `sendOTPToPhone()` in `src/lib/auth.ts`**
   ```typescript
   import axios from 'axios';

   export async function sendOTPToPhone(phone: string, otp: string): Promise<boolean> {
     try {
       const params = {
         route: process.env.MSG91_ROUTE || '4',
         sender: process.env.MSG91_SENDER_ID || 'FormFuel',
         mobiles: phone,
         authkey: process.env.MSG91_AUTH_KEY,
         message: `Your Form&Fuel OTP is: ${otp}. Valid for 10 minutes. Do not share this code.`,
         unicode: '0',
       };

       const response = await axios.get('https://api.msg91.com/api/sendhttp.php', { params });

       if (response.data.type === 'success') {
         return true;
       }

       console.error('MSG91 API returned error:', response.data);
       return false;
     } catch (error) {
       console.error('Failed to send OTP via MSG91:', error);
       return false;
     }
   }
   ```

---

## Option 4: JustCall (India-Specific)

### Setup

1. **Create JustCall Account**
   - Visit https://www.justcall.io
   - Sign up and get API credentials
   - Get API ID and API SECRET

2. **Install HTTP Client**
   ```bash
   npm install axios
   ```

3. **Add Environment Variables** to `.env`
   ```
   JUSTCALL_API_ID=your_api_id
   JUSTCALL_API_SECRET=your_api_secret
   ```

4. **Update `sendOTPToPhone()` in `src/lib/auth.ts`**
   ```typescript
   import axios from 'axios';
   import crypto from 'crypto';

   export async function sendOTPToPhone(phone: string, otp: string): Promise<boolean> {
     try {
       const apiId = process.env.JUSTCALL_API_ID;
       const apiSecret = process.env.JUSTCALL_API_SECRET;

       if (!apiId || !apiSecret) {
         console.error('JustCall credentials not configured');
         return false;
       }

       const signature = crypto
         .createHmac('sha256', apiSecret)
         .update(phone + otp)
         .digest('hex');

       const response = await axios.post('https://api.justcall.io/v1/sms/send', {
         to: phone,
         message: `Your Form&Fuel OTP is: ${otp}. Valid for 10 minutes. Do not share this code.`,
       }, {
         headers: {
           'Authorization': `Bearer ${apiId}:${apiSecret}`,
           'Content-Type': 'application/json',
         },
       });

       return response.data.success === true;
     } catch (error) {
       console.error('Failed to send OTP via JustCall:', error);
       return false;
     }
   }
   ```

---

## Implementation Checklist

For whichever provider you choose:

### Step 1: Provider Setup
- [ ] Create account with chosen provider
- [ ] Get API credentials
- [ ] Note any region/configuration requirements
- [ ] Add to `.env` file

### Step 2: SDK Installation
- [ ] Install provider SDK/package
- [ ] Update `package.json` lock file

### Step 3: Code Update
- [ ] Update `sendOTPToPhone()` function
- [ ] Replace credentials with environment variables
- [ ] Test locally with console logs

### Step 4: Testing
- [ ] Test with valid phone number
- [ ] Verify SMS delivery
- [ ] Test with invalid phone number
- [ ] Check error handling

### Step 5: Production
- [ ] Set credentials in production `.env`
- [ ] Monitor SMS delivery rates
- [ ] Set up alerts for failures
- [ ] Test with different phone networks

## OTP Message Template

Recommended SMS template:
```
Your Form&Fuel OTP is: {OTP}. Valid for 10 minutes. Do not share this code.
```

Ensure your SMS:
- ✅ Clearly states it's an OTP
- ✅ Includes expiry time
- ✅ Warns not to share
- ✅ Mentions the app name
- ✅ Stays under 160 characters (SMS length limit)

## Cost Comparison

| Provider | Cost (India) | Reliability | Support |
|----------|-------------|------------|---------|
| Twilio | ₹0.50-1 per SMS | Excellent | 24/7 |
| AWS SNS | ₹0.25-0.50 per SMS | Excellent | AWS Support |
| MSG91 | ₹0.10-0.25 per SMS | Good | Email |
| JustCall | ₹0.15-0.30 per SMS | Good | Email |

**Recommendation:** Start with Twilio for reliability, then migrate to MSG91/JustCall for cost savings as volume increases.

## Monitoring & Logging

Add logging to track OTP delivery:

```typescript
export async function sendOTPToPhone(phone: string, otp: string): Promise<boolean> {
  const startTime = Date.now();
  
  try {
    // Your SMS sending code...
    
    const duration = Date.now() - startTime;
    console.log(`✅ OTP sent to ${phone} in ${duration}ms`);
    return true;
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`❌ Failed to send OTP to ${phone} after ${duration}ms:`, error);
    
    // Send to monitoring service (e.g., Sentry, DataDog)
    // trackError({ phone, duration, error });
    
    return false;
  }
}
```

## Troubleshooting

### SMS not delivering?
1. Check phone number format (should be with country code)
2. Verify provider credentials in `.env`
3. Check provider's SMS delivery logs
4. Test with provider's dashboard directly
5. Verify phone number isn't blacklisted

### High failure rate?
1. Check if phone numbers are valid
2. Verify API rate limits
3. Check network connectivity
4. Try different provider
5. Check provider's service status

### Cost is too high?
1. Switch to MSG91/JustCall (India focus)
2. Implement message caching
3. Add retry limits
4. Monitor sending patterns
5. Negotiate bulk rates

## Next Steps

After SMS integration:
1. [ ] Test end-to-end OTP flow
2. [ ] Monitor SMS delivery metrics
3. [ ] Set up alerts for delivery failures
4. [ ] Implement rate limiting
5. [ ] Test with different carriers
6. [ ] Deploy to production

---

**Questions?** Contact: thecharaninsights@gmail.com
