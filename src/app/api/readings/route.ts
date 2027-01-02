
import { NextResponse } from 'next/server';
import { listLatestVisionCameras } from '@/lib/vision-dal';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': process.env.MOBILE_APP_ORIGIN ?? '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  const cameras = await listLatestVisionCameras();
  return NextResponse.json(cameras, { headers: CORS_HEADERS });
}
