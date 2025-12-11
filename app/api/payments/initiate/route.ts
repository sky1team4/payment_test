import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { phone, amount } = await req.json();

    if (!phone || !amount) {
      return NextResponse.json({ success: false, error: 'Missing fields' }, { status: 400 });
    }

    // Check environment variables
    const storeId = process.env.EASYPAY_STORE_ID;
    const username = process.env.EASYPAY_USERNAME;
    const password = process.env.EASYPAY_PASSWORD;

    if (!storeId || !username || !password) {
      console.error('Missing environment variables:', { 
        hasStoreId: !!storeId, 
        hasUsername: !!username, 
        hasPassword: !!password 
      });
      return NextResponse.json({ 
        success: false, 
        error: 'Server configuration error: Missing EasyPay credentials' 
      }, { status: 500 });
    }

    const orderRefNum = Date.now().toString();

    // Request body for MA (Mobile Account) transaction - using correct field names
    const body = {
      storeId: storeId,
      transactionAmount: parseFloat(amount).toFixed(2),  // Note: transactionAmount, not amount
      orderId: orderRefNum,
      mobileAccountNo: phone,  // Note: mobileAccountNo, not mobileNum
      emailAddress: "user@example.com",  // Note: emailAddress, not emailAddr
      // postBackURL is optional for Open API
    };

    // Use Node.js built-in Buffer (available in server-side)
    const auth = Buffer.from(`${username}:${password}`).toString('base64');

    // Determine EasyPay API URL (sandbox or production)
    // Using correct 2025 endpoint for MA (Mobile Account) transactions
    const useSandbox = 
      process.env.EASYPAY_USE_SANDBOX === 'true' ||
      process.env.EASYPAY_ENVIRONMENT?.toLowerCase() === 'sandbox' ||
      (process.env.EASYPAY_ENVIRONMENT === undefined && process.env.NODE_ENV === 'development');

    // Correct endpoint for MA transactions (from EasyPay 2025 documentation)
    const apiUrl = useSandbox
      ? 'https://easypaystg.easypaisa.com.pk/easypay-service/rest/v4/initiate-ma-transaction'
      : 'https://easypay.easypaisa.com.pk/easypay-service/rest/v4/initiate-ma-transaction';

    console.log('Calling EasyPay API:', {
      url: apiUrl,
      useSandbox,
      storeId,
      username: username ? `${username.substring(0, 3)}...` : 'MISSING',
      body: { ...body, storeId: '[REDACTED]' },
      authHeader: `Basic ${auth.substring(0, 20)}...`
    });

    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    // Check response status
    if (!res.ok) {
      const errorText = await res.text();
      console.error('EasyPay API error response:', {
        url: apiUrl,
        status: res.status,
        statusText: res.statusText,
        body: errorText,
        headers: Object.fromEntries(res.headers.entries())
      });
      
      // Provide more helpful error message for 404
      if (res.status === 404) {
        return NextResponse.json({ 
          success: false, 
          error: `EasyPay API endpoint not found (404). The endpoint "${apiUrl}" does not exist. Please check: 1) Your EasyPay merchant portal for the correct API endpoint URL, 2) Ensure Open API/REST API is activated for your store (${storeId}), 3) Contact EasyPay support: 042-111-003-737 or businesspartnersupport@telenorbank.pk` 
        }, { status: 500 });
      }
      
      return NextResponse.json({ 
        success: false, 
        error: `EasyPay API error: ${res.status} ${res.statusText}. Response: ${errorText.substring(0, 200)}` 
      }, { status: res.status });
    }

    // Get response text first to check if it's valid JSON
    const responseText = await res.text();
    console.log('EasyPay API response:', responseText);

    if (!responseText || responseText.trim() === '') {
      return NextResponse.json({ 
        success: false, 
        error: 'Empty response from EasyPay API' 
      }, { status: 500 });
    }

    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      console.error('Failed to parse EasyPay response:', responseText);
      return NextResponse.json({ 
        success: false, 
        error: `Invalid response from EasyPay: ${responseText.substring(0, 100)}` 
      }, { status: 500 });
    }

    // Check EasyPay response status
    // EasyPay uses responseCode (not status) - "0000" means success
    const responseCode = result.responseCode || result.status;
    const responseDesc = result.responseDesc || result.desc || result.message;
    
    if (responseCode !== "0000" && responseCode !== 0 && responseCode !== "0") {
      console.error('EasyPay API returned error:', {
        responseCode: responseCode,
        responseDesc: responseDesc,
        fullResponse: result
      });
      
      // Return detailed error message from EasyPay
      const errorMessage = responseDesc || 'Payment initiation failed';
      return NextResponse.json({ 
        success: false, 
        error: `EasyPay Error (Code: ${responseCode}): ${errorMessage}`,
        easyPayResponse: result // Include full response for debugging
      });
    }

    // Success - get payment URL (could be paymentUrl, paymentURL, or url)
    const paymentUrl = result.paymentUrl || result.paymentURL || result.url;
    
    if (!paymentUrl) {
      console.error('EasyPay success response but no paymentUrl:', result);
      return NextResponse.json({ 
        success: false, 
        error: 'EasyPay returned success but no payment URL',
        easyPayResponse: result
      });
    }

    return NextResponse.json({
      success: true,
      url: paymentUrl,  // Clean URL for WebView
      orderRefNum,
    });
  } catch (error) {
    console.error('Payment initiation error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ 
      success: false, 
      error: `Server error: ${errorMessage}` 
    }, { status: 500 });
  }
}

