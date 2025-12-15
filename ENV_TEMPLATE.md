# Environment Variables Template

Create a `.env.local` file in the root directory with these variables:

```bash
# EasyPay Sandbox Configuration

# Store ID from EasyPay merchant portal
EASYPAY_STORE_ID=your_store_id_here

# Username and Password from EasyPay merchant portal
EASYPAY_USERNAME=your_username_here
EASYPAY_PASSWORD=your_password_here

# Environment: 'sandbox' or 'production'
# Defaults to sandbox in development mode
EASYPAY_ENVIRONMENT=sandbox
# OR use this flag:
# EASYPAY_USE_SANDBOX=true

# Optional: Custom callback URL (defaults to /api/payments/callback)
# EASYPAY_CALLBACK_URL=http://your-domain.com/api/payments/callback
```

## Sandbox URLs (from PDF guide):
- Plugin Index: https://easypaystg.easypaisa.com.pk/easypay/Index.jsf
- Plugin Confirm: https://easypaystg.easypaisa.com.pk/easypay/Confirm.jsf
- REST API: https://easypaystg.easypaisa.com.pk/easypay-service/rest/v4/initiate-ma-transaction

