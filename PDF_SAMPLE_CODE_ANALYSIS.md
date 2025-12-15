# PDF Sample Code Analysis

## Sample Code from PDF Documentation

### .NET Sample (Plugin Integration):
```csharp
values.Add(new KeyValuePair<string, string>("storeld", "43"));  // Note: "storeld" not "storeId"
values.Add(new KeyValuePair<string, string>("amount", "10"));
values.Add(new KeyValuePair<string, string>("postBackURL", "..."));
values.Add(new KeyValuePair<string, string>("orderRefNum", "1101"));
values.Add(new KeyValuePair<string, string>("expiryDate", "20140606 201521"));
values.Add(new KeyValuePair<string, string>("merchantHashedReq", "..."));
values.Add(new KeyValuePair<string, string>("autoRedirect", "0"));
values.Add(new KeyValuePair<string, string>("paymentMethod", "OTC_PAYMENT_METHOD"));
values.Add(new KeyValuePair<string, string>("emailAddr", "..."));
values.Add(new KeyValuePair<string, string>("mobileNum", "..."));
```

### Python Sample (Plugin Integration):
```python
'storeld' : '43',  # Note: "storeld" not "storeId"
'amount' : '10',
'postBackURL' : '...',
'orderRefNum' : '1101',
'expiryDate' : '20140606 201521',
'merchantHashedReq' : '...',
'autoRedirect' : '0',
'paymentMethod' : 'OTC_PAYMENT_METHOD',
'emailAddr' : '...',
'mobileNum' : '...'
```

## Key Observations

### 1. Field Name Variations:
- PDF uses: `storeld` (with lowercase 'ld') - might be a typo, but could be what API expects
- PDF uses: `orderRefNum` (not `orderId`)
- PDF uses: `emailAddr` (not `emailAddress`)
- PDF uses: `mobileNum` (not `mobileAccountNo`)

### 2. Additional Fields in Plugin Integration:
- `expiryDate` - Format: "YYYYMMDD HHMMSS"
- `merchantHashedReq` - Hash key for security
- `autoRedirect` - "0" or "1"
- `paymentMethod` - "OTC_PAYMENT_METHOD" or "MA_PAYMENT_METHOD"

### 3. Important Note:
**These samples are for Plugin Integration (form POST), NOT Open API (SOAP)**

However, the SOAP API might still expect similar field names!

## Hypothesis

The SOAP API might expect:
- Field names matching the plugin integration format
- Additional fields like `expiryDate` or `paymentMethod`
- Different field names than we're currently using

## Next Steps

We should try:
1. Using field names from PDF: `orderRefNum`, `emailAddr`, `mobileNum`
2. Adding `paymentMethod: "MA_PAYMENT_METHOD"` 
3. Adding `expiryDate` if required
4. Checking if `storeld` vs `storeId` matters


