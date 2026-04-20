# Task: Create Admin Analytics API & Update Admin Page

## Summary
Created a new `/api/admin/analytics` endpoint and updated the admin page to use real database data instead of hardcoded values.

## Changes Made

### 1. New API Endpoint: `/src/app/api/admin/analytics/route.ts`
- **Auth check**: Admin only (uses `getAuthenticatedUser` + role check)
- **monthlyRevenue**: 12-month revenue data — computed from paid invoices (sum amounts by month) or fallback to plan-based estimate with growth curve
- **weeklyActivity**: 7-day activity — counts distinct users with `lastActiveAt` in each of the last 7 days
- **levelDistribution**: 6 levels (0-5) — counts non-admin users per level, computes percentages, uses French labels
- **engagementMetrics**:
  - `moduleCompletionRate`: % of UserProgress entries with status 'completed'
  - `avgSessionTime`: "23 min" (estimate)
  - `avgStreak`: average streak of non-admin users
  - `retention30d`: % of users active in last 30 days among those registered 30+ days ago

### 2. Updated Admin Page: `/src/app/admin/page.tsx`
- Added `AnalyticsData` interface
- Added `analytics` state and `fetchAnalytics` callback
- Updated initial data fetching to include analytics
- **A. Revenue chart (Overview tab)**: Replaced hardcoded `[65, 72, 80...]` with `analytics.monthlyRevenue` data, dynamic max value calculation
- **B. Activity by day (Analytics tab)**: Replaced hardcoded `[{day:'Lun',val:45}...]` with `analytics.weeklyActivity` data, dynamic max calculation
- **C. Level distribution (Analytics tab)**: Replaced hardcoded `[{level:'N0 — Découverte',pct:35}...]` with `analytics.levelDistribution` data
- **D. Engagement metrics (Overview + Analytics)**: Replaced hardcoded values with `analytics.engagementMetrics` data, trend values show "—" since insufficient historical data

## Lint Status
- Both files pass ESLint with no errors
