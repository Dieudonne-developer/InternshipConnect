# Email Configuration Setup Guide

This guide will help you configure email notifications for the Internship Connect platform, specifically for user approval notifications.

## 📧 Email Configuration

### 1. Gmail Setup (Recommended)

#### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account settings
2. Navigate to Security → 2-Step Verification
3. Enable 2-Step Verification if not already enabled

#### Step 2: Generate App Password
1. Go to Google Account → Security → 2-Step Verification
2. Scroll down to "App passwords"
3. Click "App passwords"
4. Select "Mail" and your device
5. Copy the generated 16-character password

#### Step 3: Environment Variables
Create a `.env` file in the `backend` directory with the following variables:

```env
# Email Configuration (Gmail SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-character-app-password
EMAIL_FROM=Internship Connect <your-email@gmail.com>

# Frontend URL (for email links)
FRONTEND_URL=http://10.11.217.139:3000
```

### 2. Other Email Providers

#### Outlook/Hotmail
```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_USER=your-email@outlook.com
EMAIL_PASS=your-password
```

#### Yahoo Mail
```env
EMAIL_HOST=smtp.mail.yahoo.com
EMAIL_PORT=587
EMAIL_USER=your-email@yahoo.com
EMAIL_PASS=your-app-password
```

#### Custom SMTP Server
```env
EMAIL_HOST=your-smtp-server.com
EMAIL_PORT=587
EMAIL_USER=your-username
EMAIL_PASS=your-password
```

## 🧪 Testing Email Configuration

### Method 1: Test Endpoint
1. Login as Admin user
2. Make a POST request to `/api/admin/test-email`
3. Check your email for the test message

### Method 2: Approve a User
1. Go to `/admin/user-registrations` or `/dashboard/user-registrations`
2. Approve a pending user
3. The user should receive an approval email

## 📋 Email Features

### User Approval Email Includes:
- ✅ Professional HTML template with styling
- ✅ Welcome message with user's name
- ✅ Password setup link (valid for 24 hours)
- ✅ Backup verification code (valid for 10 minutes)
- ✅ Clear next steps for the user
- ✅ Role-specific guidance
- ✅ Support contact information

### Email Template Features:
- 📱 Mobile-responsive design
- 🎨 Professional styling with gradients
- 🔗 Clickable buttons and links
- 📝 Plain text fallback
- ⏰ Time-sensitive tokens
- 🛡️ Security best practices

## 🔧 Troubleshooting

### Common Issues:

#### 1. "Authentication failed" Error
- **Cause**: Wrong password or 2FA not enabled
- **Solution**: Use App Password, not your regular Gmail password

#### 2. "Connection timeout" Error
- **Cause**: Firewall or network blocking SMTP
- **Solution**: Check firewall settings, try different port (465 for SSL)

#### 3. "Invalid credentials" Error
- **Cause**: Incorrect email or password
- **Solution**: Double-check EMAIL_USER and EMAIL_PASS

#### 4. Emails not received
- **Cause**: Check spam folder, email provider blocking
- **Solution**: Check spam folder, whitelist sender email

### Debug Information:
The system logs detailed error information when email fails:
- Email configuration status
- SMTP connection details
- Error messages and stack traces

## 🚀 Production Setup

### Security Considerations:
1. **Never commit `.env` files** to version control
2. **Use environment variables** in production
3. **Use App Passwords** instead of regular passwords
4. **Enable SSL/TLS** for email transmission
5. **Monitor email logs** for failed deliveries

### Production Environment Variables:
```env
NODE_ENV=production
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-production-email@gmail.com
EMAIL_PASS=your-production-app-password
EMAIL_FROM=Internship Connect <noreply@yourdomain.com>
FRONTEND_URL=https://yourdomain.com
```

## 📞 Support

If you encounter issues with email configuration:
1. Check the server logs for detailed error messages
2. Verify all environment variables are set correctly
3. Test with the `/api/admin/test-email` endpoint
4. Check your email provider's SMTP settings

---

**Note**: The email system is designed to be resilient - if email sending fails, the user approval process will still complete successfully, but the user won't receive the notification email.



