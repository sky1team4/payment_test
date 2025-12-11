# EasyPay Integration - React Native API Documentation

This document provides all the information needed to integrate with the EasyPay payment backend from your React Native application.

## Base URL Configuration

### ⚠️ Important for React Native Emulator/Device Testing

**`localhost` does NOT work on mobile emulators/devices!** You must use your computer's network IP address.

### Finding Your Local IP Address

**Windows:**
```powershell
ipconfig | findstr /i "IPv4"
```

**Mac/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

Look for an IP like `192.168.x.x` or `10.0.x.x` (not `127.0.0.1`).

### Development URLs

**For React Native Emulator/Device:**
```
http://192.168.100.156:3000
```
*(Replace `192.168.100.156` with YOUR computer's IP address)*

**For Postman/Browser (on same computer):**
```
http://localhost:3000
```

**Production:**
```
https://your-deployed-domain.com
```

### Quick Setup

1. Find your IP: Run `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. Update your React Native app's `BACKEND_URL` to use your IP
3. Make sure your computer and emulator/device are on the same WiFi network
4. **Windows Firewall:** Allow connections on port 3000
   - Open Windows Defender Firewall
   - Click "Allow an app or feature through Windows Defender Firewall"
   - Or run: `netsh advfirewall firewall add rule name="Next.js Dev Server" dir=in action=allow protocol=TCP localport=3000`

### Testing Your Backend URL

Before testing in the app, verify the backend is accessible:

1. **Test in browser:** Open `http://YOUR_IP:3000` (should show Next.js page)
2. **Test API endpoint:** Open `http://YOUR_IP:3000/api/payments/initiate` (should show method not allowed or error, but NOT connection refused)
3. **Test with Postman:** Use `http://YOUR_IP:3000/api/payments/initiate` instead of `localhost`

---

## API Endpoints

### 1. Initiate Payment

Initiate a payment transaction with EasyPay.

**Endpoint:** `POST /api/payments/initiate`

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "phone": "03001234567",
  "amount": "10.00"
}
```

**Request Parameters:**
- `phone` (string, required): Customer's mobile number (e.g., "03001234567")
- `amount` (string, required): Payment amount as a string (e.g., "10.00")

**Success Response (200 OK):**
```json
{
  "success": true,
  "url": "https://easypaystg.easypaisa.com.pk/easypay/...",
  "orderRefNum": "1234567890123"
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "error": "Missing fields"
}
```

**Error Response (500 Internal Server Error):**
```json
{
  "success": false,
  "error": "Server error"
}
```

**EasyPay API Error Response:**
```json
{
  "success": false,
  "error": "Error description from EasyPay"
}
```

---

## React Native Implementation Example

### Installation

```bash
npm install react-native-webview
# or
yarn add react-native-webview
```

### Payment Screen Component

```typescript
import React, { useState } from 'react';
import { View, TextInput, Button, Alert, StyleSheet, Platform } from 'react-native';
import { WebView } from 'react-native-webview';

// IMPORTANT: Use your computer's IP address for emulator/device testing
// Find your IP: Windows: `ipconfig` | Mac/Linux: `ifconfig`
// Replace 192.168.100.156 with YOUR computer's IP address
const BACKEND_URL = __DEV__ 
  ? 'http://192.168.100.156:3000'  // Development: Use your computer's IP
  : 'https://your-deployed-domain.com';  // Production: Use your deployed URL

export default function PaymentScreen() {
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [webViewVisible, setWebViewVisible] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const initiatePayment = async () => {
    // Validation
    if (!phone || !amount) {
      Alert.alert('Error', 'Please enter phone number and amount');
      return;
    }

    if (parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Amount must be greater than 0');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/payments/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: phone.trim(),
          amount: amount.trim(),
        }),
      });

      const result = await response.json();

      if (result.success) {
        setPaymentUrl(result.url);
        setWebViewVisible(true);
      } else {
        Alert.alert('Payment Error', result.error || 'Failed to initiate payment');
      }
    } catch (error) {
      console.error('Payment initiation error:', error);
      Alert.alert('Network Error', 'Failed to connect to payment server');
    } finally {
      setLoading(false);
    }
  };

  const handleWebViewNavigationStateChange = (navState: any) => {
    const { url } = navState;
    
    // Check if payment was successful or failed
    // EasyPay redirects to success/failure URLs
    if (url.includes('success') || url.includes('Success')) {
      setWebViewVisible(false);
      Alert.alert('Success', 'Payment completed successfully!');
      // Reset form
      setPhone('');
      setAmount('');
    } else if (url.includes('failure') || url.includes('Failure') || url.includes('cancel')) {
      setWebViewVisible(false);
      Alert.alert('Payment Failed', 'Payment was cancelled or failed');
    }
  };

  if (webViewVisible) {
    return (
      <View style={styles.container}>
        <WebView
          source={{ uri: paymentUrl }}
          style={styles.webview}
          javaScriptEnabled={true}
          startInLoadingState={true}
          onNavigationStateChange={handleWebViewNavigationStateChange}
          onError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.error('WebView error: ', nativeEvent);
            Alert.alert('Error', 'Failed to load payment page');
            setWebViewVisible(false);
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Phone Number (03001234567)"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <TextInput
        style={styles.input}
        placeholder="Amount (10.00)"
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
      />
      <Button
        title={loading ? "Processing..." : "Pay Now"}
        onPress={initiatePayment}
        disabled={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  webview: {
    flex: 1,
  },
});
```

---

## Test Credentials (Sandbox)

Use these test values for sandbox testing:

- **Phone Number:** `03001234567`
- **CNIC:** `1234567890123`
- **Amount:** `10.00` (minimum test amount)

---

## Error Handling

### Common Errors

1. **"Missing fields"**
   - Ensure both `phone` and `amount` are provided in the request body

2. **"Server error"**
   - Backend issue - check server logs
   - Verify environment variables are set correctly

3. **EasyPay API Errors**
   - Check the `error` field in response for specific EasyPay error messages
   - Verify credentials are correct
   - Ensure sandbox is activated in merchant portal

4. **Network Errors / "Failed to connect to payment server"**
   - ❌ **Don't use `localhost`** - Use your computer's IP address instead
   - Verify backend URL uses your IP: `http://192.168.x.x:3000` (not `localhost`)
   - Ensure your computer and emulator/device are on the same WiFi network
   - Check Windows Firewall allows connections on port 3000
   - Verify backend server is running: `yarn dev`
   - Test the URL in browser first: `http://YOUR_IP:3000/api/payments/initiate`

---

## Payment Flow

1. User enters phone number and amount
2. App calls `POST /api/payments/initiate`
3. Backend returns payment URL
4. App opens WebView with payment URL
5. User completes payment in EasyPay WebView
6. EasyPay redirects to success/failure page
7. App detects redirect and closes WebView
8. App shows success/failure message to user

---

## Important Notes

- Always use HTTPS in production
- Store the backend URL in environment variables or config
- Handle network timeouts appropriately
- The `orderRefNum` returned can be used to track the transaction
- Payment status updates are sent to the backend callback URL (handled server-side)
- WebView should handle both success and failure redirects from EasyPay

---

## Support

For backend issues, contact the backend developer.
For EasyPay merchant account issues, contact EasyPay support:
- Phone: 042-111-003-737
- Email: businesspartnersupport@telenorbank.pk

