import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();

    const userId = auth.userId;
    const user = await db.user.findUnique({ where: { id: userId } });

    if (!user || !user.stripeCustomerId) {
      return NextResponse.json(
        { success: false, message: 'Aucun compte Stripe associé. Veuillez d\'abord souscrire à un abonnement.' },
        { status: 400 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // Create a Stripe Customer Portal session
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${appUrl}/subscription`,
    });

    return NextResponse.json({
      success: true,
      url: portalSession.url,
    });
  } catch (error: unknown) {
    console.error('Stripe portal error:', error);
    const message = error instanceof Error ? error.message : 'Erreur lors de l\'ouverture du portail client.';
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
