import { NextResponse } from 'next/server';
import { stripe, STRIPE_PLANS, type PlanId } from '@/lib/stripe';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();

    const userId = auth.userId;
    const { planId } = await request.json();

    if (!planId || !STRIPE_PLANS[planId as PlanId]) {
      return NextResponse.json(
        { success: false, message: 'Plan invalide. Choisissez "starter" ou "pro".' },
        { status: 400 }
      );
    }

    const plan = STRIPE_PLANS[planId as PlanId];
    const user = await db.user.findUnique({ where: { id: userId } });

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Utilisateur introuvable.' },
        { status: 404 }
      );
    }

    // If user already has this plan and an active subscription, reject
    if (user.plan === planId && user.stripeSubscriptionId && user.stripeCurrentPeriodEnd && new Date(user.stripeCurrentPeriodEnd) > new Date()) {
      return NextResponse.json(
        { success: false, message: 'Vous êtes déjà abonné à ce plan.' },
        { status: 400 }
      );
    }

    // Create or retrieve Stripe customer
    let customerId = user.stripeCustomerId;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: {
          userId: user.id,
        },
      });
      customerId = customer.id;

      // Save customer ID to database
      await db.user.update({
        where: { id: userId },
        data: { stripeCustomerId: customerId },
      });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // Create Checkout Session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: plan.priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      allow_promotion_codes: true,
      success_url: `${appUrl}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/billing/cancel`,
      metadata: {
        userId: user.id,
        planId: planId,
      },
      subscription_data: {
        metadata: {
          userId: user.id,
          planId: planId,
        },
        // 14-day free trial for Pro plan
        trial_period_days: planId === 'pro' ? 14 : undefined,
      },
    });

    return NextResponse.json({
      success: true,
      url: session.url,
      sessionId: session.id,
    });
  } catch (error: unknown) {
    console.error('Stripe checkout error:', error);
    const message = error instanceof Error ? error.message : 'Erreur lors de la création de la session de paiement.';
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
