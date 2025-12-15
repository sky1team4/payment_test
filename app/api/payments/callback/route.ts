import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'callback/route.ts:3',message:'Callback route called',data:{timestamp:Date.now()},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'G'})}).catch(()=>{});
  // #endregion
  const body = await req.json();  // EasyPay sends JSON
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'callback/route.ts:7',message:'Callback body parsed',data:{bodyKeys:Object.keys(body),bodySize:JSON.stringify(body).length,hasOrderRefNum:!!body.orderRefNum,hasStatus:!!body.status,hasDesc:!!body.desc},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'G'})}).catch(()=>{});
  // #endregion
  // Extract callback parameters (used for logging and future database updates)
  const { orderRefNum, status, desc } = body;

  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'callback/route.ts:12',message:'Callback parameters extracted',data:{orderRefNum,status,desc,fullBody:body},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'G'})}).catch(()=>{});
  // #endregion

  // TODO: Update your database with status (SUCCESS/FAILED)
  // Example: await updatePaymentStatus(orderRefNum, status, desc);

  console.log('Callback received:', {
    orderRefNum,
    status,
    desc,
    fullBody: body
  });
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/c22bfdfb-929f-4803-a670-051a0ea9d7ea',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'callback/route.ts:22',message:'Returning OK response to EasyPay',data:{orderRefNum,status},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'G'})}).catch(()=>{});
  // #endregion
  return new NextResponse('OK');  // EasyPay expects plain OK
}

