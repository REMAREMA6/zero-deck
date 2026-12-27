import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl, getSessionToken, unavailableResponse } from '../../../lib/session-proxy';

async function forward(request: NextRequest, body?: string) {
  const token = getSessionToken(request);
  if (!token) {
    return NextResponse.json({ error: { message: 'Sign-in is required.' } }, { status: 401 });
  }
  const base = getApiBaseUrl();
  if (!base) return unavailableResponse('Owner controls are unavailable.');
  try {
    const upstream = await fetch(new URL('/v1/owner', base), {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        authorization: 'Bearer ' + token,
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body }),
      cache: 'no-store',
      redirect: 'manual',
    });
    return NextResponse.json(await upstream.json().catch(() => null), {
      status: upstream.status,
      headers: { 'cache-control': 'no-store' },
    });
  } catch {
    return unavailableResponse('Owner controls are unavailable.');
  }
}

export const GET = (request: NextRequest) => forward(request);

export async function POST(request: NextRequest) {
  // The API validates the change; this route only accepts same-origin JSON.
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return NextResponse.json({ error: { message: 'JSON is required.' } }, { status: 415 });
  }
  return forward(request, await request.text());
}
