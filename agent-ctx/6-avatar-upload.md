# Task 6: Add Avatar Upload Feature

## Work Record

### API Route Created
- `/src/app/api/avatar/route.ts` — POST endpoint
  - Auth: `getAuthenticatedUser` + `unauthorizedResponse` from `@/lib/api-auth`
  - Validates: avatar must be `data:image/` base64 data URL, max 700000 chars (~500KB)
  - Stores in `User.avatar` field (Prisma `String?`, already exists in schema)
  - Returns `{ success, message, avatar }` on success

### Settings Page Updated
- `/src/app/settings/page.tsx` — Added avatar upload to Profile section
  - New state: `uploadingAvatar`, `avatarInputRef` (useState-based ref)
  - New handler: `handleAvatarUpload` — validates file type/size, resizes via canvas (200x200 max), converts to JPEG 0.8 quality, POSTs to `/api/avatar`
  - Avatar area: clickable, shows image or first-letter fallback, camera icon hover overlay, spinner during upload
  - On success: updates local state, shows toast, calls `refreshUser()`

### Verification
- ESLint: 0 new errors (pre-existing dashboard error unrelated)
- No new dependencies needed
- No schema changes needed (User.avatar already exists as String?)
