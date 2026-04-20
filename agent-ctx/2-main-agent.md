# Task 2: Implement Account Deletion Feature

## Agent: Main Agent

## Work Log

### 1. Added DELETE endpoint to `/api/settings/route.ts`
- Added `DELETE` export function to the existing route file (GET and PATCH already existed)
- Authentication via `getAuthenticatedUser` from `@/lib/api-auth`
- Requires `currentPassword` in request body — returns 400 if missing
- Verifies password using `compare` from `bcryptjs`
- Deletes all user-related data in FK-safe order:
  1. QuizAttempt records
  2. Badge records
  3. Notification records
  4. Certificate records
  5. Document records
  6. UserProgress records
  7. Invoice records
  8. User record (last)
- Returns `{ success: true, message: 'Compte supprimé avec succès' }`
- Returns appropriate error responses (400 for bad password, 401 for unauthenticated, 500 for server error)

### 2. Updated Settings page (`/src/app/settings/page.tsx`)
- Added `useRouter` import from `next/navigation`
- Added three new state variables:
  - `deleteConfirmOpen` (boolean) — controls modal visibility
  - `deletePassword` (string) — password input for confirmation
  - `deleteLoading` (boolean) — loading state during deletion
- Replaced the old `handleDeleteAccount` (which used `confirm()` and showed "feature in development" toast) with a proper async function that:
  1. Calls `DELETE /api/settings` with `{ currentPassword: deletePassword }`
  2. On success: closes modal, clears password, calls `logout()`, redirects to `/`
  3. On error: shows toast with error message
- Changed the "Supprimer mon compte" button to open the modal instead of calling the old handler
- Added a proper modal dialog with:
  - Dark overlay backdrop (`bg-black/60 backdrop-blur-sm`) that closes modal on click
  - Warning triangle icon in a red circle
  - Title "Supprimer votre compte"
  - Warning message about irreversible deletion with red "irréversible" highlight
  - Password input field with auto-focus and Enter key support
  - "Annuler" button (border style)
  - "Supprimer définitivement" button (red, disabled until password entered, shows spinner when loading)
- Existing page structure and all other functionality preserved

### Lint Check
- ESLint passes with 0 errors (1 pre-existing warning in stripe webhook unrelated to this change)

## Stage Summary
- DELETE API endpoint fully implemented with authentication, password verification, and cascading data deletion
- Settings page now uses a professional modal dialog instead of browser `confirm()`
- All existing functionality preserved
- Clean lint result
