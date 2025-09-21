/**
 * OTP Service for sending SMS/OTP
 * Supports multiple SMS providers for Indian phone numbers
 */

// Normalize Indian phone number
const normalizeIndianPhone = (phone) => {
  // Remove any spaces or special characters
  let cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
  
  // Add +91 if not present
  if (cleanPhone.startsWith('91') && cleanPhone.length === 12) {
    cleanPhone = '+' + cleanPhone;
  } else if (cleanPhone.startsWith('+91') && cleanPhone.length === 13) {
    // Already correct format
  } else if (cleanPhone.length === 10 && cleanPhone.startsWith('6') || cleanPhone.startsWith('7') || cleanPhone.startsWith('8') || cleanPhone.startsWith('9')) {
    cleanPhone = '+91' + cleanPhone;
  }
  
  return cleanPhone;
};

// SMS Service using different providers
const sendSMS = async (phone, message) => {
  const normalizedPhone = normalizeIndianPhone(phone);
  console.log(`📱 SMS to ${normalizedPhone}: ${message}`);
  
  // For development/testing - just log to console
  if (process.env.NODE_ENV === 'development' || !process.env.SMS_PROVIDER) {
    console.log(`🔧 [DEV MODE] OTP would be sent to: ${normalizedPhone}`);
    console.log(`📱 Message: ${message}`);
    return { success: true, messageId: 'dev-' + Date.now() };
  }
  
  // Production SMS providers
  try {
    switch (process.env.SMS_PROVIDER) {
      case 'twilio':
        return await sendViaTwilio(normalizedPhone, message);
      case 'aws-sns':
        return await sendViaAWSSNS(normalizedPhone, message);
      case 'msg91':
        return await sendViaMsg91(normalizedPhone, message);
      case 'textlocal':
        return await sendViaTextLocal(normalizedPhone, message);
      default:
        console.log(`📱 [FALLBACK] SMS to ${normalizedPhone}: ${message}`);
        return { success: true, messageId: 'fallback-' + Date.now() };
    }
  } catch (error) {
    console.error('SMS sending failed:', error);
    // Fallback to console logging
    console.log(`📱 [FALLBACK] SMS to ${normalizedPhone}: ${message}`);
    return { success: true, messageId: 'fallback-' + Date.now() };
  }
};

// Twilio SMS integration
const sendViaTwilio = async (phone, message) => {
  const twilio = require('twilio');
  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  
  const result = await client.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE_NUMBER, // Your Twilio number
    to: phone
  });
  
  return { success: true, messageId: result.sid };
};

// AWS SNS SMS integration
const sendViaAWSSNS = async (phone, message) => {
  const AWS = require('aws-sdk');
  const sns = new AWS.SNS({
    region: process.env.AWS_REGION || 'ap-south-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  });
  
  const params = {
    Message: message,
    PhoneNumber: phone
  };
  
  const result = await sns.publish(params).promise();
  return { success: true, messageId: result.MessageId };
};

// MSG91 SMS integration (Popular in India)
const sendViaMsg91 = async (phone, message) => {
  const axios = require('axios');
  
  const response = await axios.post('https://api.msg91.com/api/v5/flow/', {
    template_id: process.env.MSG91_TEMPLATE_ID,
    sender: process.env.MSG91_SENDER_ID,
    mobiles: phone.replace('+', ''),
    message: message
  }, {
    headers: {
      'authkey': process.env.MSG91_AUTH_KEY,
      'Content-Type': 'application/json'
    }
  });
  
  return { success: true, messageId: response.data.request_id };
};

// TextLocal SMS integration (Popular in India)
const sendViaTextLocal = async (phone, message) => {
  const axios = require('axios');
  
  const response = await axios.post('https://api.textlocal.in/send/', {
    apikey: process.env.TEXTLOCAL_API_KEY,
    numbers: phone.replace('+', ''),
    message: message,
    sender: process.env.TEXTLOCAL_SENDER_ID || 'TXTLCL'
  });
  
  return { success: true, messageId: response.data.batch_id };
};

// Send OTP to phone number
const sendOTP = async (phone, otp) => {
  const message = `Your Transport Tracker OTP is: ${otp}. Valid for 10 minutes. Do not share this code.`;
  
  try {
    const result = await sendSMS(phone, message);
    return {
      success: true,
      message: 'OTP sent successfully',
      messageId: result.messageId
    };
  } catch (error) {
    console.error('Error sending OTP:', error);
    return {
      success: false,
      message: 'Failed to send OTP'
    };
  }
};

// Send welcome message after successful registration
const sendWelcomeMessage = async (phone, name) => {
  const message = `Welcome to Transport Tracker, ${name}! Your account has been successfully created.`;
  
  try {
    const result = await sendSMS(phone, message);
    return {
      success: true,
      message: 'Welcome message sent',
      messageId: result.messageId
    };
  } catch (error) {
    console.error('Error sending welcome message:', error);
    return {
      success: false,
      message: 'Failed to send welcome message'
    };
  }
};

module.exports = {
  sendOTP,
  sendWelcomeMessage
};
