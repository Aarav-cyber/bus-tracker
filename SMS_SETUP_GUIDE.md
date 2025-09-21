# SMS/OTP Setup Guide for Indian Phone Numbers

## Current Status
- ✅ Phone number validation updated for Indian numbers (+91)
- ✅ Frontend phone input formatting implemented
- ✅ Multiple SMS provider integrations ready
- ⚠️ Currently in development mode (OTP logged to console)

## SMS Provider Options

### 1. Development Mode (Current)
OTP is logged to console. No real SMS sent.
```bash
# In backend/.env
NODE_ENV=development
# or leave SMS_PROVIDER empty
```

### 2. Twilio (International)
```bash
# Install Twilio
npm install twilio

# In backend/.env
SMS_PROVIDER=twilio
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

### 3. MSG91 (Recommended for India)
```bash
# Install axios (already installed)
npm install axios

# In backend/.env
SMS_PROVIDER=msg91
MSG91_AUTH_KEY=your_auth_key
MSG91_SENDER_ID=your_sender_id
MSG91_TEMPLATE_ID=your_template_id
```

### 4. TextLocal (Popular in India)
```bash
# In backend/.env
SMS_PROVIDER=textlocal
TEXTLOCAL_API_KEY=your_api_key
TEXTLOCAL_SENDER_ID=TXTLCL
```

### 5. AWS SNS
```bash
# Install AWS SDK
npm install aws-sdk

# In backend/.env
SMS_PROVIDER=aws-sns
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=ap-south-1
```

## Phone Number Format Support

The system now supports:
- `9876543210` (10 digits) → automatically becomes `+919876543210`
- `919876543210` (12 digits) → automatically becomes `+919876543210`
- `+919876543210` (13 digits) → kept as is

## Testing

1. **Development Mode**: OTP appears in backend console
2. **Production Mode**: OTP sent via selected SMS provider

## Demo Accounts (After Seeding)

Run `npm run seed` in backend directory to create:
- Driver: `+1234567890` / password: `123456`
- User: `+9876543210` / password: `123456`
- Driver: `+5555555555` / password: `123456`

## Next Steps

1. Choose an SMS provider
2. Get API credentials
3. Update backend/.env file
4. Test with real phone numbers
