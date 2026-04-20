import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

const CHALLENGE_IDS = [
  'complete-2-modules',
  'quiz-80',
  'ask-assistant-3',
  'generate-document',
  'explore-new-path',
  'check-leaderboard',
  'review-notes',
  'streak-keep',
  'complete-project',
  'share-knowledge',
];

const XP_REWARDS: Record<string, number> = {
  'complete-2-modules': 100,
  'quiz-80': 150,
  'ask-assistant-3': 100,
  'generate-document': 100,
  'explore-new-path': 200,
  'check-leaderboard': 50,
  'review-notes': 100,
  'streak-keep': 75,
  'complete-project': 250,
  'share-knowledge': 50,
};

function getTodayChallengeId(): string {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  return CHALLENGE_IDS[dayOfYear % CHALLENGE_IDS.length];
}

function getStartOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export async function GET(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user) return unauthorizedResponse();

  const challengeId = getTodayChallengeId();
  const xpReward = XP_REWARDS[challengeId] ?? 0;

  // Check if there's a Notification with type='daily_challenge' for this user created today
  const startOfToday = getStartOfToday();
  const existing = await db.notification.findFirst({
    where: {
      userId: user.userId,
      type: 'daily_challenge',
      message: `challenge-id:${challengeId}`,
      createdAt: {
        gte: startOfToday,
      },
    },
  });

  return NextResponse.json({
    success: true,
    challengeId,
    completed: !!existing,
    xpAwarded: existing ? xpReward : 0,
  });
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user) return unauthorizedResponse();

  const body = await request.json();
  const { challengeId } = body as { challengeId?: string };

  // Verify the challenge ID matches today's challenge (prevent spoofing)
  const todayChallengeId = getTodayChallengeId();
  if (!challengeId || challengeId !== todayChallengeId) {
    return NextResponse.json(
      { success: false, message: 'Défi invalide pour aujourd\'hui' },
      { status: 400 }
    );
  }

  // Check if already completed today (prevent double-completion)
  const startOfToday = getStartOfToday();
  const existing = await db.notification.findFirst({
    where: {
      userId: user.userId,
      type: 'daily_challenge',
      message: `challenge-id:${challengeId}`,
      createdAt: {
        gte: startOfToday,
      },
    },
  });

  if (existing) {
    return NextResponse.json({
      success: true,
      message: 'Défi déjà complété aujourd\'hui',
      xpAwarded: 0,
    });
  }

  // Award XP
  const xpReward = XP_REWARDS[challengeId] ?? 0;

  // Create notification and update XP in parallel
  await Promise.all([
    db.notification.create({
      data: {
        userId: user.userId,
        title: 'Défi du jour complété !',
        message: `challenge-id:${challengeId}`,
        type: 'daily_challenge',
        read: false,
      },
    }),
    db.user.update({
      where: { id: user.userId },
      data: { xp: { increment: xpReward } },
    }),
  ]);

  return NextResponse.json({
    success: true,
    xpAwarded: xpReward,
  });
}
