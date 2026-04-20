import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/auth';

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/register',
  '/legal/cgu',
  '/legal/privacy',
  '/legal/notices',
  '/verify',
  '/contact',
];

// API routes that don't require authentication
const PUBLIC_API_ROUTES = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/paths',
  '/api/certificates/verify',
  '/api/contact',
  '/api/stripe/webhook', // Stripe sends webhooks without JWT
];

// Routes that require admin role
const ADMIN_ROUTES = [
  '/admin',
  '/api/admin',
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow static files and Next.js internals
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.includes('.') // static files
  ) {
    return NextResponse.next();
  }

  // Check if route is public
  const isPublicPage = PUBLIC_ROUTES.some(
    route => pathname === route || pathname.startsWith(route + '/')
  );
  const isPublicApi = PUBLIC_API_ROUTES.some(
    route => pathname.startsWith(route)
  );

  // Read token from cookie or Authorization header
  const cookieToken = request.cookies.get('techpath_session')?.value;
  const authHeader = request.headers.get('authorization');
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const token = cookieToken || bearerToken;

  let authPayload: { userId: string; email: string; role: string; plan: string } | null = null;

  if (token) {
    authPayload = await verifyToken(token);
  }

  // If no valid token, handle accordingly
  if (!authPayload) {
    // Allow public pages and API routes
    if (isPublicPage || isPublicApi) {
      return NextResponse.next();
    }

    // For API routes, return 401
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { success: false, message: 'Authentification requise' },
        { status: 401 }
      );
    }

    // For protected pages, redirect to login
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // User is authenticated — check admin routes
  const isAdminRoute = ADMIN_ROUTES.some(
    route => pathname.startsWith(route)
  );

  if (isAdminRoute && authPayload.role !== 'admin') {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { success: false, message: 'Accès refusé — droits admin requis' },
        { status: 403 }
      );
    }
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // If user is logged in and tries to access login/register, redirect to dashboard
  if (isPublicPage && (pathname === '/login' || pathname === '/register')) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Add auth info to request headers for API routes to use
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-auth-user-id', authPayload.userId);
  requestHeaders.set('x-auth-email', authPayload.email);
  requestHeaders.set('x-auth-role', authPayload.role);
  requestHeaders.set('x-auth-plan', authPayload.plan);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico (favicon)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
