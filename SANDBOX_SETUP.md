# EasyPay Sandbox Testing Environment Setup

## ✅ Setup Complete

The sandbox environment has been configured with comprehensive debugging instrumentation.

## Sandbox URLs (Verified from PDF)

According to the Merchant Integration Guide PDF:

- **Plugin Index Page:** `https://easypaystg.easypaisa.com.pk/easypay/Index.jsf`
- **Plugin Confirmation Page:** `https://easypaystg.easypaisa.com.pk/easypay/Confirm.jsf`
- **REST API (Current Implementation):** `https://easypaystg.easypaisa.com.pk/easypay-service/rest/v4/initiate-ma-transaction`
- **Merchant Portal:** `https://easypaystg.easypaisa.com.pk/easypay-merchant/faces/pg/site/Login.jsf`

## Environment Configuration

The code automatically uses sandbox when:
- `EASYPAY_USE_SANDBOX=true` is set, OR
- `EASYPAY_ENVIRONMENT=sandbox` is set, OR
- Neither is set AND `NODE_ENV=development` (default behavior)

## Debug Instrumentation

Comprehensive logging has been added to track:

### Payment Initiate Route (`/api/payments/initiate`)
- ✅ Request body parsing
- ✅ Environment variable loading
- ✅ Sandbox detection logic
- ✅ API URL selection
- ✅ Request body construction
- ✅ Auth header generation
- ✅ API call execution
- ✅ Response parsing and validation
- ✅ Payment URL extraction
- ✅ Error handling

### Payment Callback Route (`/api/payments/callback`)
- ✅ Callback receipt
- ✅ Body parsing
- ✅ Parameter extraction
- ✅ Response handling

All logs are written to: `/Users/muddassiraslamm/Desktop/easypaisa/.cursor/debug.log`

## Testing Checklist

Before testing, ensure:

- [ ] `.env.local` file exists with:
  - `EASYPAY_STORE_ID` (your sandbox store ID)
  - `EASYPAY_USERNAME` (your sandbox username)
  - `EASYPAY_PASSWORD` (your sandbox password)
  - `EASYPAY_ENVIRONMENT=sandbox` (or leave unset in development)

- [ ] Next.js dev server is running: `npm run dev` or `yarn dev`

- [ ] You have sandbox credentials from EasyPay merchant portal

## Test Flow

1. **Start the server:** `npm run dev` or `yarn dev`
2. **Open the test page:** `http://localhost:3000`
3. **Enter test data:**
   - Phone: `03001234567` (or your test phone)
   - Amount: `10.00`
4. **Click "Initiate Payment"**
5. **Check logs:** Review `/Users/muddassiraslamm/Desktop/easypaisa/.cursor/debug.log` for detailed flow

## Expected Behavior

### Success Flow:
1. Request received with phone and amount
2. Environment variables loaded successfully
3. Sandbox mode detected
4. API URL set to sandbox endpoint
5. Request sent to EasyPay sandbox
6. Response received with payment URL
7. Payment URL returned to frontend

### Common Issues:

**Missing Environment Variables:**
- Check `.env.local` exists in project root
- Verify all three variables are set
- Restart dev server after adding variables

**404 Error from EasyPay:**
- Verify REST API is enabled for your store in merchant portal
- Check store ID is correct
- Contact EasyPay support if needed

**Authentication Errors:**
- Verify username and password are correct
- Check credentials are for sandbox environment
- Ensure no extra spaces in `.env.local`

## Debug Log Analysis

After running a test, check the debug log for:
- **Hypothesis A:** Request flow and validation
- **Hypothesis B:** Environment variable loading
- **Hypothesis C:** Request body construction
- **Hypothesis D:** Auth header generation
- **Hypothesis E:** Sandbox detection and URL selection
- **Hypothesis F:** API call and response handling
- **Hypothesis G:** Callback handling

Each log entry includes:
- Location (file:line)
- Message description
- Relevant data
- Timestamp
- Hypothesis ID

## Next Steps

1. Run the test and review debug logs
2. Verify all hypotheses are confirmed
3. Check for any errors in the flow
4. Test callback endpoint separately if needed

