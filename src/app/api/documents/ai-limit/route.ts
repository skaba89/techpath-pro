import { NextResponse } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';
import { checkAiLimit } from '@/lib/ai-limits';

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();

    const limitInfo = await checkAiLimit(auth.userId, auth.plan);

    return NextResponse.json({
      success: true,
      limit: {
        allowed: limitInfo.allowed,
        remaining: limitInfo.remaining,
        limit: limitInfo.limit,
        label: limitInfo.label,
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
