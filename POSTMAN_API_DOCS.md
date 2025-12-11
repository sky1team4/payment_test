# EasyPay Backend API - Postman Testing Guide

Quick reference for testing the EasyPay payment backend with Postman.

---

## Quick Setup

### 1. Create Postman Environment

Create a new environment in Postman with these variables:

| Variable | Value |
|----------|-------|
| `base_url` | `http://localhost:3000` |
| `phone` | `03001234567` |
| `amount` | `10.00` |

---

## API Endpoints

### 1. Initiate Payment

**Method:** `POST`  
**URL:** `{{base_url}}/api/payments/initiate`  
**Or directly:** `http://localhost:3000/api/payments/initiate`

**Headers:**
- `Content-Type: application/json`

**Body (select "raw" → "JSON"):**
```json
{
  "phone": "03001234567",
  "amount": "10.00"
}
```

**Copy-paste ready:**
```json
{"phone":"03001234567","amount":"10.00"}
```

**Expected Success Response (200 OK):**
```json
{
  "success": true,
  "url": "https://easypaystg.easypaisa.com.pk/easypay/merchant/index.jsp?token=abc123...",
  "orderRefNum": "1734567890123"
}
```

**Expected Error Responses:**
- **400 Bad Request:** `{"success": false, "error": "Missing fields"}`
- **500 Server Error:** `{"success": false, "error": "Server error"}`
- **EasyPay Error:** `{"success": false, "error": "Invalid credentials"}`

---

### 2. Payment Callback (Webhook)

**Method:** `POST`  
**URL:** `{{base_url}}/api/payments/callback`  
**Or directly:** `http://localhost:3000/api/payments/callback`

**Headers:**
- `Content-Type: application/json`

**Body (select "raw" → "JSON") - Success Example:**
```json
{
  "orderRefNum": "1734567890123",
  "status": "SUCCESS",
  "desc": "Transaction successful",
  "amount": "10.00",
  "transactionId": "TXN123456789"
}
```

**Copy-paste ready (Success):**
```json
{"orderRefNum":"1734567890123","status":"SUCCESS","desc":"Transaction successful","amount":"10.00"}
```

**Copy-paste ready (Failure):**
```json
{"orderRefNum":"1734567890123","status":"FAILED","desc":"Transaction failed","amount":"10.00"}
```

**Expected Response:**
- Status: `200 OK`
- Body: `OK` (plain text)

---

## Postman Collection (Import Ready)

**Import this collection into Postman:**

1. Click "Import" in Postman
2. Select "Raw text"
3. Paste the JSON below
4. Click "Import"

```json
{
  "info": {
    "name": "EasyPay Payment API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Initiate Payment",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"phone\":\"03001234567\",\"amount\":\"10.00\"}",
          "options": {
            "raw": {
              "language": "json"
            }
          }
        },
        "url": {
          "raw": "{{base_url}}/api/payments/initiate",
          "host": ["{{base_url}}"],
          "path": ["api", "payments", "initiate"]
        }
      }
    },
    {
      "name": "Payment Callback",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"orderRefNum\":\"1734567890123\",\"status\":\"SUCCESS\",\"desc\":\"Transaction successful\"}",
          "options": {
            "raw": {
              "language": "json"
            }
          }
        },
        "url": {
          "raw": "{{base_url}}/api/payments/callback",
          "host": ["{{base_url}}"],
          "path": ["api", "payments", "callback"]
        }
      }
    }
  ],
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:3000"
    }
  ]
}
```

---

## Quick Test Cases

### ✅ Valid Request
**Body:**
```json
{"phone":"03001234567","amount":"10.00"}
```
**Expected:** `200 OK` with `success: true` and `url` field

### ❌ Missing Phone
**Body:**
```json
{"amount":"10.00"}
```
**Expected:** `400 Bad Request` - `{"success": false, "error": "Missing fields"}`

### ❌ Missing Amount
**Body:**
```json
{"phone":"03001234567"}
```
**Expected:** `400 Bad Request` - `{"success": false, "error": "Missing fields"}`

### ❌ Empty Body
**Body:**
```json
{}
```
**Expected:** `400 Bad Request` - `{"success": false, "error": "Missing fields"}`

---

## Postman Scripts (Optional)

### Pre-request Script (Initiate Payment)
Add to "Pre-request Script" tab:
```javascript
pm.environment.set("order_id", Date.now().toString());
```

### Test Script (Initiate Payment)
Add to "Tests" tab:
```javascript
pm.test("Status is 200", () => pm.response.to.have.status(200));
pm.test("Has success field", () => {
    const json = pm.response.json();
    pm.expect(json).to.have.property('success');
});
pm.test("Has payment URL on success", () => {
    const json = pm.response.json();
    if (json.success) {
        pm.expect(json).to.have.property('url');
        pm.environment.set("order_ref_num", json.orderRefNum);
    }
});
```

---

## Setup Checklist

- [ ] Backend running: `yarn dev`
- [ ] `.env.local` file with EasyPay credentials
- [ ] Postman environment created
- [ ] Select environment in Postman dropdown

---

## Troubleshooting

| Error | Solution |
|-------|----------|
| "Missing fields" | Check JSON body has `phone` and `amount` |
| "Server error" | Check backend logs, verify `.env.local` |
| Connection refused | Ensure backend is running on port 3000 |
| EasyPay errors | Verify credentials in `.env.local` |

---

## cURL Commands

**Initiate Payment:**
```bash
curl -X POST http://localhost:3000/api/payments/initiate -H "Content-Type: application/json" -d '{"phone":"03001234567","amount":"10.00"}'
```

**Test Callback:**
```bash
curl -X POST http://localhost:3000/api/payments/callback -H "Content-Type: application/json" -d '{"orderRefNum":"123456","status":"SUCCESS","desc":"Test"}'
```

---

## Important Notes

- Use the `url` from initiate response to test payment in browser
- Callback is called by EasyPay servers (not your app)
- Update `postBackURL` in backend code for production
- Amounts should be strings: `"10.00"` not `10.00`

