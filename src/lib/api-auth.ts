import { NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { db } from '@/lib/db';

/**
 * Get authenticated user ID from request.
 * The middleware sets x-auth-user-id header after JWT verification.
 * Falls back to JWT verification from cookie/Bearer token if middleware didn't set headers.
 * Always verifies role/plan against the database to avoid stale JWT data.
 *
 * Returns { userId, email, role, plan, suspended } or null if not authenticated.
 */
export async function getAuthenticatedUser(request: Request): Promise<{
  userId: string;
  email: string;
  role: string;
  plan: string;
} | null> {
  let userId: string | null = null;
  let email: string | null = null;

  // Priority 1: Use middleware-injected headers (already verified JWT)
  const middlewareUserId = request.headers.get('x-auth-user-id');
  if (middlewareUserId) {
    userId = middlewareUserId;
    email = request.headers.get('x-auth-email') || '';
  } else {
    // Priority 2: Verify JWT directly from cookie/Bearer token
    const auth = await getAuthFromRequest(request);
    if (!auth) return null;
    userId = auth.userId;
    email = auth.email;
  }

  // Always verify user status and current role/plan from the database
  // This prevents stale JWT claims from granting incorrect access
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { role: true, plan: true, suspended: true },
  });

  if (!user) return null;
  if (user.suspended) return null;

  return {
    userId,
    email: email || '',
    role: user.role,
    plan: user.plan,
  };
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
