import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();  // EasyPay sends JSON
  const { orderRefNum, status, desc } = body;

  // TODO: Update your database with status (SUCCESS/FAILED)

  console.log('Callback received:', body);
  return new NextResponse('OK');  // EasyPay expects plain OK
}

