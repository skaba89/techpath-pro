---
Task ID: 3
Agent: Main Agent
Task: Phase 1 — Fondations Sécurité & Auth

Work Log:
- Installed jose and cookie packages for JWT
- Created /src/lib/auth.ts with JWT utilities (createToken, verifyToken, getAuthFromRequest, setSessionCookie, clearSessionCookie)
- Created /src/lib/api-auth.ts helper (getAuthenticatedUser, unauthorizedResponse, forbiddenResponse)
- Updated /src/app/api/auth/login/route.ts to issue JWT and set httpOnly cookie
- Updated /src/app/api/auth/register/route.ts to issue JWT, create welcome notification and first badge
- Created /src/app/api/auth/logout/route.ts to clear session cookie
- Created /src/app/api/auth/me/route.ts to verify session and return user data
- Created /src/middleware.ts for route protection (public routes, auth-required routes, admin-only routes)
- Updated ALL API routes to use getAuthenticatedUser instead of x-user-id header
- Created /src/hooks/use-auth.ts centralized auth hook using httpOnly cookies
- Updated ALL client pages (10 pages) to use useAuth hook instead of localStorage
- Fixed TypeScript implicit any errors in multiple API routes
- Excluded prisma/seed.ts from tsconfig to fix build
- Generated Prisma client
- Build passes with zero errors, lint is clean

Stage Summary:
- Auth system fully migrated from insecure localStorage + x-user-id to secure JWT + httpOnly cookies
- Middleware protects all routes automatically
- Admin routes require admin role
- All client pages use centralized useAuth hook
- Build and lint both pass cleanly
