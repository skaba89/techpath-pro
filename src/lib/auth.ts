import { SignJWT, jwtVerify } from 'jose';
import { parse, serialize } from 'cookie';

export interface AuthPayload {
  userId: string;
  email: string;
  role: string;
  plan: string;
}

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required. Set it in .env');
}
const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

const COOKIE_NAME = 'techpath_session';
const TOKEN_EXPIRY = '7d'; // 7 days

/**
 * Create a JWT token for a user
 */
export async function createToken(payload: AuthPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setIssuer('techpath-pro')
    .setAudience('techpath-pro')
    .setExpirationTime(TOKEN_EXPIRY)
    .sign(JWT_SECRET);
}

/**
 * Verify a JWT token and return the payload
 */
export async function verifyToken(token: string): Promise<AuthPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      issuer: 'techpath-pro',
      audience: 'techpath-pro',
    });
    return {
      userId: payload.userId as string,
      email: payload.email as string,
      role: payload.role as string,
      plan: payload.plan as string,
    };
  } catch {
    return null;
  }
}

/**
 * Get auth payload from a Request object (reads from cookie or Authorization header)
 */
export async function getAuthFromRequest(request: Request): Promise<AuthPayload | null> {
  // 1. Try cookie first
  const cookieHeader = request.headers.get('cookie');
  if (cookieHeader) {
    const cookies = parse(cookieHeader);
    const token = cookies[COOKIE_NAME];
    if (token) {
      const payload = await verifyToken(token);
      if (payload) return payload;
    }
  }

  // 2. Try Authorization header (Bearer token)
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    const payload = await verifyToken(token);
    if (payload) return payload;
  }

  // 3. Legacy: x-user-id header (for backward compat during transition)
  const legacyUserId = request.headers.get('x-user-id');
  if (legacyUserId) {
    // We still need to validate this against the DB in the API route
    // This is a temporary bridge — will be removed
    return null; // Force migration to JWT
  }

  return null;
}

/**
 * Set the session cookie in a Response
 */
export function setSessionCookie(token: string): string {
  return serialize(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

/**
 * Clear the session cookie
 */
export function clearSessionCookie(): string {
  return serialize(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

/**
 * Get the cookie name for client-side reference
 */
export function getCookieName(): string {
  return COOKIE_NAME;
}
