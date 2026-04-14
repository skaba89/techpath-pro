import { db } from './db';

/**
 * AI usage limits per plan.
 * Starter: 5 AI requests per day (assistant + document generation combined)
 * Pro: Unlimited
 * Enterprise: Unlimited
 */
export const AI_LIMITS: Record<string, { dailyLimit: number; label: string }> = {
  starter: { dailyLimit: 5, label: '5 requêtes/jour' },
  pro: { dailyLimit: -1, label: 'Illimité' },
  enterprise: { dailyLimit: -1, label: 'Illimité' },
};

/**
 * Check if a user has exceeded their AI usage limit.
 * Returns { allowed, remaining, limit }
 */
export async function checkAiLimit(userId: string, plan: string): Promise<{
  allowed: boolean;
  remaining: number;
  limit: number;
  label: string;
}> {
  const config = AI_LIMITS[plan] || AI_LIMITS.starter;

  // Unlimited plans
  if (config.dailyLimit === -1) {
    return { allowed: true, remaining: -1, limit: -1, label: config.label };
  }

  // Count today's AI-related notifications as a proxy for usage
  // We use a dedicated approach: count documents generated + assistant messages
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayStr = today.toISOString();

  // Count documents generated today
  const docsGenerated = await db.document.count({
    where: {
      userId,
      status: 'generated',
      createdAt: { gte: todayStr },
    },
  });

  // Count modules generated today (via content update)
  // We use notifications as a proxy for assistant usage
  const assistantNotifications = await db.notification.count({
    where: {
      userId,
      type: 'ai_usage',
      createdAt: { gte: todayStr },
    },
  });

  const used = docsGenerated + assistantNotifications;
  const remaining = Math.max(0, config.dailyLimit - used);

  return {
    allowed: used < config.dailyLimit,
    remaining,
    limit: config.dailyLimit,
    label: config.label,
  };
}

/**
 * Record an AI usage event for rate limiting.
 * Creates a notification entry used as a usage counter.
 */
export async function recordAiUsage(userId: string, type: 'assistant' | 'document' | 'module', detail?: string): Promise<void> {
  await db.notification.create({
    data: {
      userId,
      title: `[AI_USAGE] ${type}`,
      message: detail || `${type} usage`,
      type: 'ai_usage',
    },
  });
}
