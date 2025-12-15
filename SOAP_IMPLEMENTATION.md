# EasyPay SOAP API Implementation

## ✅ Critical Discovery

**EasyPay's "Open API" uses SOAP, not REST!**

This explains why we were getting "SYSTEM ERROR" (0001) - we were trying to use a REST endpoint when EasyPay actually uses SOAP over HTTPS.

## Changes Made

### 1. Installed SOAP Library
```bash
npm install soap
```

### 2. Updated API Implementation
- **Changed from:** REST API (`/rest/v4/initiate-ma-transaction`)
- **Changed to:** SOAP API using WSDL

### 3. SOAP Configuration

**WSDL URLs:**
- **Sandbox:** `https://easypaystg.easypaisa.com.pk/easypay-service/PartnerBusinessService/META-INF/wsdl/partner/transaction/PartnerBusinessService.wsdl`
- **Production:** `https://easypay.easypaisa.com.pk/easypay-service/PartnerBusinessService/META-INF/wsdl/partner/transaction/PartnerBusinessService.wsdl`

**SOAP Endpoint:**
- `https://easypay.easypaisa.com.pk:443/easypay-service/PartnerBusinessService`

**Operations Available:**
1. `initiateTransaction` - For OTC and MA transactions
2. `inquireTransaction` - To inquire transaction status
3. `initiateCCTransaction` - For Credit Card transactions

## Implementation Details

### SOAP Request Parameters
```typescript
{
  storeId: string,
  orderId: string,
  transactionAmount: string,
  mobileAccountNo: string,
  emailAddress: string,
  postBackURL: string
}
```

### Authentication
- Uses Basic Authentication (username:password)
- Set via `client.setSecurity(new soap.BasicAuthSecurity(username, password))`

### Response Handling
- SOAP responses are wrapped in objects
- Extract data from `result.return` or `result.initiateTransactionResponse`
- Check `responseCode` - "0000" means success

## Testing

The code now uses SOAP API. Test it:

1. **Restart your dev server:**
   ```bash
   npm run dev
   ```

2. **Test payment initiation:**
   - Open `http://localhost:3000`
   - Enter phone and amount
   - Click "Initiate Payment"

3. **Check debug logs:**
   - Logs will show SOAP client creation
   - SOAP operation call
   - SOAP response parsing

## Expected Behavior

### Success Response:
- SOAP client created successfully
- `initiateTransaction` operation called
- Response with `responseCode: "0000"`
- Payment URL returned

### Error Handling:
- SOAP client creation errors
- SOAP operation errors
- Response parsing errors
- All logged with detailed information

## Debug Logs

All SOAP operations are logged with `runId:'run4'` and `hypothesisId:'K'` to track:
- WSDL URL determination
- SOAP client creation
- Operation parameters
- SOAP response structure
- Error details

## Next Steps

1. **Test the SOAP implementation**
2. **Review debug logs** to verify SOAP communication
3. **If errors occur**, check:
   - WSDL URL accessibility
   - SOAP request format
   - Response structure
   - Authentication

## Documentation Reference

From EasyPay merchant portal documentation:
- **Communication Protocol:** SOAP over HTTPS
- **WSDL URL:** Provided in merchant portal
- **Operations:** initiateTransaction, inquireTransaction, initiateCCTransaction
- **Authentication:** Basic Auth (username:password)

## Important Notes

- SOAP is different from REST - uses XML instead of JSON
- WSDL defines the service contract
- SOAP responses are wrapped in XML envelopes
- The `soap` library handles XML parsing automatically

