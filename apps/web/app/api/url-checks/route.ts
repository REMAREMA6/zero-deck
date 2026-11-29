import { NextRequest, NextResponse } from 'next/server';
import { URLCheckInputSchema } from '@zerodeck/contracts';
import {
  clearSessionCookie,
  getApiBaseUrl,
  getSessionToken,
  unavailableResponse,
} from '../../../lib/session-proxy';

export async function POST(request: NextRequest) {
  const token = getSessionToken(request);
  if (!token) {
    return NextResponse.json(
      { error: { code: 'UNAUTHENTICATED', message: 'Sign-in is required.' } },
      { status: 401, headers: { 'cache-control': 'no-store' } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: 'INVALID_JSON', message: 'The request body is invalid.' } },
      { status: 400, headers: { 'cache-control': 'no-store' } },
    );
  }

  const parsed = URLCheckInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: 'VALIDATION_ERROR', message: 'A URL and explicit consent are required.' } },
      { status: 422, headers: { 'cache-control': 'no-store' } },
    );
  }

  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return unavailableResponse('Website checking is unavailable.');

  try {
    const upstream = await fetch(new URL('/v1/url-checks', apiBaseUrl), {
      method: 'POST',
      headers: {
        authorization: 'Bearer ' + token,
        'content-type': 'application/json',
      },
      body: JSON.stringify(parsed.data),
      cache: 'no-store',
      redirect: 'manual',
    });
    const data = await upstream.json().catch(() => null);
    const response = NextResponse.json(
      data ?? { error: { code: 'UPSTREAM_ERROR', message: 'Website checking is unavailable.' } },
      { status: upstream.status, headers: { 'cache-control': 'no-store' } },
    );
    if (upstream.status === 401) clearSessionCookie(response);
    return response;
  } catch {
    return unavailableResponse('Website checking is unavailable.');
  }
}
