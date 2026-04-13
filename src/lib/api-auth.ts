import { NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';

/**
 * Get authenticated user ID from request.
 * The middleware sets x-auth-user-id header after JWT verification.
 * Falls back to JWT verification from cookie/Bearer token if middleware didn't set headers.
 * 
 * Returns { userId, email, role, plan } or null if not authenticated.
 */
export async function getAuthenticatedUser(request: Request): Promise<{
  userId: string;
  email: string;
  role: string;
  plan: string;
} | null> {
  // Priority 1: Use middleware-injected headers (most secure, already verified)
  const middlewareUserId = request.headers.get('x-auth-user-id');
  if (middlewareUserId) {
    return {
      userId: middlewareUserId,
      email: request.headers.get('x-auth-email') || '',
      role: request.headers.get('x-auth-role') || 'learner',
      plan: request.headers.get('x-auth-plan') || 'starter',
    };
  }

  // Priority 2: Verify JWT directly from cookie/Bearer token
  const auth = await getAuthFromRequest(request);
  return auth;
}

/**
 * Helper to create a 401 response
 */
export function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, message: 'Authentification requise' },
    { status: 401 }
  );
}

/**
 * Helper to create a 403 response
 */
export function forbiddenResponse(message = 'Accès refusé') {
  return NextResponse.json(
    { success: false, message },
    { status: 403 }
  );
}
