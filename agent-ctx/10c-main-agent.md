# Task 10c — Improve Documents page, Paths page, and Seed data

## Summary
Enhanced the Documents page with plan limit awareness and expandable previews, improved the Paths page with dynamic API data and enrollment tracking, and updated the seed data with 17 comprehensive paths.

## Changes Made

### Documents Page (/src/app/documents/page.tsx)
- AI generation limit banner for Starter plan (5/day) with progress bar
- Stats summary cards (total, by type)
- Expandable document preview (inline section rendering)
- Visual type selector (4 buttons) instead of dropdown
- Enhanced level selector with names
- Plan-aware generation dialog (disabled when limit reached)
- Improved card layout with type-specific colors and icons

### New API Endpoint (/src/app/api/documents/ai-limit/route.ts)
- Returns AI usage limit info for the current user
- Used by Documents page for plan-aware UI

### Paths Page (/src/app/paths/page.tsx)
- Switched from static data to /api/paths API
- Enrollment badges and progress bars from /api/progress
- Dynamic category tabs from API data
- Difficulty badges, SVG stat icons
- Enrollment-aware CTA text

### Seed Data (/prisma/seed.ts)
- 17 paths: SQL, Python, Data Engineer, dbt, Airflow, Spark, Kafka, AWS, GCP, Azure, DevOps, Kubernetes, Terraform, BI, Machine Learning, Git & GitHub, Docker
- Admin user: admin@techpath.pro (plan: pro, role: admin)
- Demo user: demo@techpath.pro (plan: starter, 5 enrolled paths)
- 4 sample documents

### Static Data (/src/lib/data.ts)
- Synced with new 17 paths and categories

## Build Status
- TypeScript: 0 errors
- ESLint: clean
- Routes: 44 generated
