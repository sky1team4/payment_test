import { NextRequest, NextResponse } from 'next/server';
import * as soap from 'soap';

export async function POST(req: NextRequest) {
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:3',message:'Payment initiate route called - SOAP API with PDF field names',data:{timestamp:Date.now(),apiType:'SOAP',fieldNames:'Using PDF format'},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  try {
    const { phone, amount } = await req.json();

    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:8',message:'Request body parsed',data:{hasPhone:!!phone,hasAmount:!!amount,phoneLength:phone?.length,amountValue:amount},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    if (!phone || !amount) {
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:12',message:'Validation failed - missing fields',data:{hasPhone:!!phone,hasAmount:!!amount},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      return NextResponse.json({ success: false, error: 'Missing fields' }, { status: 400 });
    }

    // Check environment variables
    const storeId = process.env.EASYPAY_STORE_ID;
    const username = process.env.EASYPAY_USERNAME;
    const password = process.env.EASYPAY_PASSWORD;

    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:20',message:'Environment variables loaded',data:{hasStoreId:!!storeId,hasUsername:!!username,hasPassword:!!password,storeIdLength:storeId?.length,usernameLength:username?.length,nodeEnv:process.env.NODE_ENV},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'B'})}).catch(()=>{});
    // #endregion

    if (!storeId || !username || !password) {
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:25',message:'Missing environment variables - returning error',data:{hasStoreId:!!storeId,hasUsername:!!username,hasPassword:!!password},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
      // #endregion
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

    // Request body for MA (Mobile Account) transaction
    // Testing different field name variations based on EasyPay API requirements
    const callbackUrl = process.env.EASYPAY_CALLBACK_URL || 
      `${req.headers.get('origin') || 'http://localhost:3000'}/api/payments/callback`;
    
    // Try multiple field name variations - EasyPay API might expect different names
    const body = {
      storeId: storeId,
      amount: parseFloat(amount).toFixed(2),  // Try 'amount' instead of 'transactionAmount'
      orderId: orderRefNum,
      mobileNum: phone,  // Try 'mobileNum' instead of 'mobileAccountNo' (matches PDF plugin format)
      emailAddr: "user@example.com",  // Try 'emailAddr' instead of 'emailAddress' (matches PDF)
      postBackURL: callbackUrl,
    };
    
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:59',message:'Trying alternative field names',data:{fieldNames:'amount,mobileNum,emailAddr (matching PDF plugin format)',body},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'J'})}).catch(()=>{});
    // #endregion

    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:42',message:'Request body prepared (will convert to PDF field names for SOAP)',data:{orderId:orderRefNum,amount:body.amount,mobileNum:body.mobileNum,emailAddr:body.emailAddr,postBackURL:body.postBackURL,allBodyKeys:Object.keys(body),fullBody:body},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'C'})}).catch(()=>{});
    // #endregion

    // Use Node.js built-in Buffer (available in server-side)
    const auth = Buffer.from(`${username}:${password}`).toString('base64');

    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:48',message:'Auth header generated for SOAP',data:{authHeaderLength:auth.length,authHeaderPrefix:auth.substring(0,10)},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'D'})}).catch(()=>{});
    // #endregion

    // Determine EasyPay API URL (sandbox or production)
    // EasyPay uses SOAP API, not REST API!
    const useSandbox = 
      process.env.EASYPAY_USE_SANDBOX === 'true' ||
      process.env.EASYPAY_ENVIRONMENT?.toLowerCase() === 'sandbox' ||
      (process.env.EASYPAY_ENVIRONMENT === undefined && process.env.NODE_ENV === 'development');

    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:55',message:'Sandbox detection logic',data:{useSandbox,envUseSandbox:process.env.EASYPAY_USE_SANDBOX,envEnvironment:process.env.EASYPAY_ENVIRONMENT,nodeEnv:process.env.NODE_ENV},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'E'})}).catch(()=>{});
    // #endregion

    // SOAP WSDL URL (from EasyPay documentation)
    const wsdlUrl = useSandbox
      ? 'https://easypaystg.easypaisa.com.pk/easypay-service/PartnerBusinessService/META-INF/wsdl/partner/transaction/PartnerBusinessService.wsdl'
      : 'https://easypay.easypaisa.com.pk/easypay-service/PartnerBusinessService/META-INF/wsdl/partner/transaction/PartnerBusinessService.wsdl';
    
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:78',message:'SOAP WSDL URL determined',data:{wsdlUrl,useSandbox,apiType:'SOAP'},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'K'})}).catch(()=>{});
    // #endregion

    console.log('Calling EasyPay SOAP API:', {
      wsdlUrl,
      useSandbox,
      storeId,
      username: username ? `${username.substring(0, 3)}...` : 'MISSING',
      operation: 'initiateTransaction'
    });

    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:70',message:'About to create SOAP client',data:{wsdlUrl,operation:'initiateTransaction',requestBody:body},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'K'})}).catch(()=>{});
    // #endregion

    // Create SOAP client from WSDL
    const client = await soap.createClientAsync(wsdlUrl, {
      wsdl_options: {
        timeout: 30000,
      }
    });

    // Add Basic Auth to SOAP client
    client.setSecurity(new soap.BasicAuthSecurity(username, password));

    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:95',message:'SOAP client created',data:{hasClient:!!client,operations:client ? Object.keys(client) : []},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'K'})}).catch(()=>{});
    // #endregion

    // Prepare SOAP request parameters
    // Based on PDF sample code, trying field names that match PDF documentation
    // PDF samples use: orderRefNum, emailAddr, mobileNum, paymentMethod
    const expiryDate = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
    const expiryDateStr = expiryDate.toISOString().replace(/[-:]/g, '').replace('T', ' ').substring(0, 17); // Format: YYYYMMDD HHMMSS
    
    const soapParams = {
      storeId: parseInt(storeId, 10) || storeId,  // Try as number first
      orderRefNum: orderRefNum,  // PDF uses orderRefNum, not orderId
      transactionAmount: parseFloat(amount).toFixed(2),
      mobileNum: phone,  // PDF uses mobileNum, not mobileAccountNo
      emailAddr: "user@example.com",  // PDF uses emailAddr, not emailAddress
      postBackURL: callbackUrl,
      paymentMethod: "MA_PAYMENT_METHOD",  // PDF shows paymentMethod field
      expiryDate: expiryDateStr,  // PDF shows expiryDate field
    };
    
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:133',message:'SOAP params using PDF field names',data:{soapParams,fieldNames:'Using PDF format: orderRefNum, mobileNum, emailAddr, paymentMethod, expiryDate'},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'N'})}).catch(()=>{});
    // #endregion
    
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:130',message:'SOAP parameters prepared with storeId type check',data:{soapParams,storeIdType:typeof soapParams.storeId,storeIdValue:soapParams.storeId},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'L'})}).catch(()=>{});
    // #endregion

    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:105',message:'Calling SOAP initiateTransaction with PDF field names',data:{operation:'initiateTransaction',soapParams,wsdlOperations:client ? Object.keys(client).filter(k => k.includes('Transaction')) : []},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'K'})}).catch(()=>{});
    // #endregion

    // Call SOAP operation: initiateTransaction
    let result;
    try {
      [result] = await client.initiateTransactionAsync(soapParams);
      
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:145',message:'SOAP response received successfully',data:{hasResult:!!result,resultKeys:result ? Object.keys(result) : [],result,resultStringified:JSON.stringify(result)},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'K'})}).catch(()=>{});
      // #endregion
    } catch (soapError: any) {
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:150',message:'SOAP operation error',data:{errorName:soapError?.name,errorMessage:soapError?.message,errorBody:soapError?.body,errorResponse:soapError?.response,fullError:JSON.stringify(soapError)},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'K'})}).catch(()=>{});
      // #endregion
      console.error('SOAP operation error:', soapError);
      throw soapError;
    }

    console.log('EasyPay SOAP API response:', result);

    // SOAP responses are typically wrapped in an object
    // Extract the actual response data - check multiple possible response structures
    const responseData = result?.return || result?.initiateTransactionResponse || result?.response || result;
    
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:165',message:'Extracting response data from SOAP result',data:{hasReturn:!!result?.return,hasInitiateTransactionResponse:!!result?.initiateTransactionResponse,hasResponse:!!result?.response,resultKeys:Object.keys(result || {}),responseData,responseDataKeys:Object.keys(responseData || {})},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'M'})}).catch(()=>{});
    // #endregion
    
    // Check EasyPay response status
    // EasyPay uses responseCode (not status) - "0000" means success
    const responseCode = responseData?.responseCode || responseData?.status || result?.responseCode;
    const responseDesc = responseData?.responseDesc || responseData?.desc || responseData?.message || result?.responseDesc || result?.desc || result?.message || 'No description provided';
    
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:130',message:'Checking SOAP response code',data:{responseCode,responseDesc,isSuccess:responseCode==="0000"||responseCode===0||responseCode==="0",responseData},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'K'})}).catch(()=>{});
    // #endregion
    
    if (responseCode !== "0000" && responseCode !== 0 && responseCode !== "0") {
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:135',message:'EasyPay SOAP returned error code',data:{responseCode,responseDesc,fullResponse:result,responseData},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'K'})}).catch(()=>{});
      // #endregion
      console.error('EasyPay SOAP API returned error:', {
        responseCode: responseCode,
        responseDesc: responseDesc,
        fullResponse: result,
        responseData: responseData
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
    const paymentUrl = responseData?.paymentUrl || responseData?.paymentURL || responseData?.url || result?.paymentUrl || result?.paymentURL || result?.url;
    
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:150',message:'Extracting payment URL from SOAP response',data:{hasPaymentUrl:!!paymentUrl,paymentUrl,responseData,result},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'K'})}).catch(()=>{});
    // #endregion
    
    if (!paymentUrl) {
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:155',message:'Success but no payment URL found in SOAP response',data:{result,responseData},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'K'})}).catch(()=>{});
      // #endregion
      console.error('EasyPay SOAP success response but no paymentUrl:', { result, responseData });
      return NextResponse.json({ 
        success: false, 
        error: 'EasyPay returned success but no payment URL',
        easyPayResponse: result
      });
    }

    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:165',message:'SOAP payment initiation successful',data:{orderRefNum,paymentUrl},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'K'})}).catch(()=>{});
    // #endregion

    return NextResponse.json({
      success: true,
      url: paymentUrl,  // Clean URL for WebView
      orderRefNum,
    });
  } catch (error) {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:172',message:'Exception caught in SOAP payment initiate',data:{errorName:error instanceof Error?error.name:'Unknown',errorMessage:error instanceof Error?error.message:String(error),errorStack:error instanceof Error?error.stack:undefined},timestamp:Date.now(),sessionId:'debug-session',runId:'run5',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    console.error('Payment initiation error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ 
      success: false, 
      error: `Server error: ${errorMessage}` 
    }, { status: 500 });
  }
}

