import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();  // EasyPay sends JSON
  // Extract callback parameters (used for logging and future database updates)
  const { orderRefNum, status, desc } = body;

  // TODO: Update your database with status (SUCCESS/FAILED)
  // Example: await updatePaymentStatus(orderRefNum, status, desc);

  console.log('Callback received:', {
    orderRefNum,
    status,
    desc,
    fullBody: body
  });
  return new NextResponse('OK');  // EasyPay expects plain OK
}

