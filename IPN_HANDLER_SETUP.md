# EasyPay IPN (Instant Payment Notification) Handler Setup Guide

## What is IPN Handler?

IPN (Instant Payment Notification) is a webhook URL that EasyPay calls to notify your server when a payment transaction is completed (success or failure). This allows your backend to automatically update payment status in your database.

---

## IPN Handler URL Configuration

### Step 1: Determine Your IPN Handler URL

**For Development (Local Testing):**
```
http://192.168.100.156:3000/api/payments/callback
```
*(Use your computer's IP address - find it with `ipconfig` on Windows)*

**For Production:**
```
https://your-domain.com/api/payments/callback
```
*(Replace with your actual deployed domain)*

---

## Step 2: Configure in EasyPay Merchant Portal

1. **Log in to Merchant Portal:**
   - URL: https://easypay.easypaisa.com.pk/easypay-merchant/
   - Use your merchant credentials

2. **Navigate to IPN Handler Settings:**
   - Go to: **Settings** → **IPN Handler** or **Integration** → **IPN/Webhook Settings**
   - Look for: "IPN URL", "Callback URL", or "Webhook URL"

3. **Enter Your IPN URL:**
   - Paste your callback URL (from Step 1)
   - Example: `http://192.168.100.156:3000/api/payments/callback`

---

## Step 3: Select IPN Parameters

EasyPay allows you to select which parameters are sent in the IPN callback. Here's what to select:

### ✅ **Required Parameters (Select These):**

1. **orderId** / **orderRefNum** - Your order reference number
   - **Why:** Identifies which transaction this callback is for
   - **Use:** Match with your database records

2. **status** / **transactionStatus** - Payment status
   - **Why:** Know if payment succeeded or failed
   - **Values:** Usually "SUCCESS", "FAILED", "PENDING", "CANCELLED"

3. **amount** / **transactionAmount** - Payment amount
   - **Why:** Verify the amount matches your records
   - **Use:** Security check to prevent amount tampering

4. **transactionId** / **easypayTransactionId** - EasyPay's transaction ID
   - **Why:** Unique identifier for the transaction
   - **Use:** Store for reference and dispute resolution

### ✅ **Recommended Parameters:**

5. **desc** / **description** / **responseDesc** - Transaction description
   - **Why:** Detailed error messages or success confirmation
   - **Use:** Logging and debugging

6. **responseCode** - EasyPay response code
   - **Why:** Specific error codes (e.g., "0000" = success, "0001" = system error)
   - **Use:** Better error handling

7. **dateTime** / **transactionDateTime** - Transaction timestamp
   - **Why:** Know exactly when payment was processed
   - **Use:** Audit trail and reporting

8. **mobileNum** / **mobileAccountNo** - Customer phone number
   - **Why:** Identify the customer
   - **Use:** Customer service and records

### ⚠️ **Optional Parameters (Select if Needed):**

9. **storeId** - Your merchant store ID
   - **Why:** Verify the callback is for your store
   - **Use:** Security validation

10. **emailAddress** - Customer email
    - **Why:** Send confirmation emails
    - **Use:** Customer notifications

11. **paymentMethod** - Payment method used (MA, OTC, etc.)
    - **Why:** Analytics and reporting
    - **Use:** Business intelligence

---

## Step 4: IPN Handler URL Format

Your callback endpoint should accept **POST** requests with **JSON** body.

**Example IPN Payload:**
```json
{
  "orderId": "1734567890123",
  "status": "SUCCESS",
  "transactionId": "TXN123456789",
  "amount": "10.00",
  "responseCode": "0000",
  "desc": "Transaction successful",
  "mobileNum": "03001234567",
  "dateTime": "2025-12-11 17:30:45"
}
```

---

## Step 5: Test Your IPN Handler

### Test with Postman:

1. **URL:** `http://localhost:3000/api/payments/callback`
2. **Method:** `POST`
3. **Headers:** `Content-Type: application/json`
4. **Body (Success Example):**
```json
{
  "orderId": "1234567890",
  "status": "SUCCESS",
  "transactionId": "TXN123456",
  "amount": "10.00",
  "responseCode": "0000",
  "desc": "Transaction successful"
}
```

5. **Body (Failure Example):**
```json
{
  "orderId": "1234567890",
  "status": "FAILED",
  "transactionId": "TXN123456",
  "amount": "10.00",
  "responseCode": "0001",
  "desc": "Transaction failed"
}
```

**Expected Response:** `OK` (plain text, status 200)

---

## Step 6: Update Your Callback Handler

Your callback route (`app/api/payments/callback/route.ts`) is already set up to receive these parameters. You just need to:

1. **Extract the parameters** (already done)
2. **Update your database** (add your database logic)
3. **Return "OK"** (already done)

**Example Database Update:**
```typescript
// In app/api/payments/callback/route.ts
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { orderRefNum, status, desc, transactionId, amount } = body;

  // Update your database
  await updatePaymentStatus(orderRefNum, {
    status,
    transactionId,
    amount,
    description: desc,
    updatedAt: new Date()
  });

  console.log('Payment callback processed:', { orderRefNum, status });
  return new NextResponse('OK');
}
```

---

## Important Notes

### ⚠️ **Security Considerations:**

1. **Validate the Callback:**
   - Verify the `amount` matches your records
   - Check `orderId` exists in your database
   - Consider IP whitelist (EasyPay server IPs)

2. **Idempotency:**
   - EasyPay may send the same callback multiple times
   - Check if you've already processed this transaction
   - Use `transactionId` to prevent duplicate processing

3. **HTTPS in Production:**
   - Always use HTTPS for production IPN URLs
   - Never use HTTP in production (security risk)

### 📝 **Common Issues:**

1. **IPN Not Received:**
   - Check if URL is accessible from internet (use ngrok for local testing)
   - Verify firewall allows incoming connections
   - Check EasyPay portal for IPN delivery logs

2. **Wrong Parameters:**
   - Double-check which parameters you selected in portal
   - Update your callback handler to match

3. **Timeout Errors:**
   - Keep your callback handler fast (< 5 seconds)
   - Return "OK" immediately, process async

---

## For Local Development (Testing IPN)

Since EasyPay can't reach `localhost`, use a tunneling service:

### Option 1: ngrok (Recommended)
```bash
# Install ngrok
npm install -g ngrok

# Start your Next.js server
yarn dev

# In another terminal, create tunnel
ngrok http 3000

# Use the ngrok URL in EasyPay portal:
# https://abc123.ngrok.io/api/payments/callback
```

### Option 2: Use Production URL
- Deploy to Vercel/Netlify
- Use the production URL in EasyPay portal
- Test with real transactions

---

## Quick Checklist

- [ ] IPN URL configured in EasyPay merchant portal
- [ ] Required parameters selected (orderId, status, amount, transactionId)
- [ ] Callback endpoint returns "OK" (status 200)
- [ ] Database update logic added
- [ ] Tested with Postman
- [ ] HTTPS enabled for production
- [ ] Error handling implemented
- [ ] Logging added for debugging

---

## Support

If you have issues:
- **EasyPay Support:** 042-111-003-737
- **Email:** businesspartnersupport@telenorbank.pk
- **Ask:** "Help configuring IPN handler URL for store [YOUR_STORE_ID]"

