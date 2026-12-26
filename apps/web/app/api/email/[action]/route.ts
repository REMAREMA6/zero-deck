import { NextResponse } from 'next/server';

const ROUTES: Record<string, string> = {
  'request-verification': '/v1/email-verification-challenges',
  verify: '/v1/email-verification',
  'request-reset': '/v1/account-recovery-challenges',
  reset: '/v1/account-recovery',
};

export async function POST(request: Request, context: { params: Promise<{ action: string }> }) {
  const path = ROUTES[(await context.params).action];
  if (!path) return NextResponse.json(null, { status: 404 });
  const base = process.env.API_INTERNAL_URL;
  const unavailable = () =>
    NextResponse.json({ error: { message: 'Email is unavailable.' } }, { status: 503 });
  if (!base) return unavailable();
  try {
    const upstream = await fetch(new URL(path, base), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: await request.text(),
      cache: 'no-store',
    });
    return NextResponse.json(await upstream.json().catch(() => null), {
      status: upstream.status,
      headers: { 'cache-control': 'no-store' },
    });
  } catch {
    return unavailable();
  }
}
