import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { stripe, STRIPE_PLANS, type PlanId } from '@/lib/stripe';
import { db } from '@/lib/db';
import Stripe from 'stripe';

// Disable body parsing — Stripe needs the raw body to verify the signature
export const runtime = 'nodejs';

// Use eslint-disable for the any types — Stripe webhook objects are dynamic
/* eslint-disable @typescript-eslint/no-explicit-any */

export async function POST(request: Request) {
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { success: false, message: 'Signature Stripe manquante.' },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_placeholder';
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erreur de vérification webhook.';
    console.error('Stripe webhook verification failed:', message);
    return NextResponse.json(
      { success: false, message },
      { status: 400 }
    );
  }

  // Handle the event
  try {
    const eventData = event.data.object as any;

    switch (event.type) {
      case 'checkout.session.completed': {
        const userId = eventData.metadata?.userId;
        const planId = eventData.metadata?.planId as PlanId | undefined;

        if (userId && planId && STRIPE_PLANS[planId]) {
          const subscriptionId = eventData.subscription as string;

          await db.user.update({
            where: { id: userId },
            data: {
              plan: planId,
              stripeSubscriptionId: subscriptionId,
              stripePriceId: STRIPE_PLANS[planId].priceId,
            },
          });

          await db.notification.create({
            data: {
              userId,
              title: 'Abonnement activé !',
              message: `Votre plan ${STRIPE_PLANS[planId].name} est maintenant actif. Profitez de toutes les fonctionnalités !`,
              type: 'content',
            },
          });
        }
        break;
      }

      case 'customer.subscription.updated': {
        // Subscription update events may not carry metadata from checkout.
        // Look up user by stripeCustomerId as fallback.
        const customerId = eventData.customer as string;
        const metadataUserId = eventData.metadata?.userId;
        const planId = eventData.metadata?.planId as PlanId | undefined;
        const currentPeriodEnd = eventData.current_period_end as number | undefined;

        // Try metadata first, then fall back to DB lookup by stripeCustomerId
        let userId: string | null = metadataUserId || null;
        if (!userId && customerId) {
          const customerUser = await db.user.findFirst({
            where: { stripeCustomerId: customerId },
            select: { id: true },
          });
          userId = customerUser?.id || null;
        }

        if (userId) {
          const updateData: Record<string, unknown> = {};

          if (currentPeriodEnd) {
            updateData.stripeCurrentPeriodEnd = new Date(currentPeriodEnd * 1000);
          }

          // If plan changed
          if (planId && STRIPE_PLANS[planId]) {
            updateData.plan = planId;
            updateData.stripePriceId = eventData.items?.data?.[0]?.price?.id || STRIPE_PLANS[planId].priceId;
          }

          await db.user.update({
            where: { id: userId },
            data: updateData,
          });
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const metadataUserId = eventData.metadata?.userId;
        const customerId = eventData.customer as string;

        // Try metadata first, then fall back to DB lookup
        let userId: string | null = metadataUserId || null;
        if (!userId && customerId) {
          const customerUser = await db.user.findFirst({
            where: { stripeCustomerId: customerId },
            select: { id: true },
          });
          userId = customerUser?.id || null;
        }

        if (userId) {
          await db.user.update({
            where: { id: userId },
            data: {
              plan: 'starter',
              stripeSubscriptionId: null,
              stripePriceId: null,
              stripeCurrentPeriodEnd: null,
            },
          });

          await db.notification.create({
            data: {
              userId,
              title: 'Abonnement résilié',
              message: 'Votre abonnement a été résilié. Vous êtes maintenant sur le plan Starter.',
              type: 'info',
            },
          });
        }
        break;
      }

      case 'invoice.paid': {
        const customerId = eventData.customer as string;

        const user = await db.user.findFirst({
          where: { stripeCustomerId: customerId },
        });

        if (user) {
          // Save invoice record
          const existingInvoice = await db.invoice.findUnique({
            where: { stripeInvoiceId: eventData.id },
          });

          if (!existingInvoice) {
            await db.invoice.create({
              data: {
                userId: user.id,
                stripeInvoiceId: eventData.id,
                amount: eventData.amount_paid ?? eventData.total ?? 0,
                currency: eventData.currency || 'eur',
                status: 'paid',
                description: eventData.lines?.data?.[0]?.description || `Plan ${user.plan} - Abonnement`,
                pdfUrl: eventData.invoice_pdf || null,
                paidAt: new Date(),
              },
            });
          }

          // Update subscription period end from the invoice's subscription ID
          const invoiceSubId = eventData.subscription as string | null;
          if (invoiceSubId) {
            try {
              const subscription = await stripe.subscriptions.retrieve(invoiceSubId);
              const periodEnd = (subscription as any).current_period_end as number;
              if (periodEnd) {
                await db.user.update({
                  where: { id: user.id },
                  data: {
                    stripeCurrentPeriodEnd: new Date(periodEnd * 1000),
                  },
                });
              }
            } catch (retrieveErr) {
              console.error('Failed to retrieve subscription for period end update:', retrieveErr);
            }
          }
        }
        break;
      }

      case 'invoice.payment_failed': {
        const customerId = eventData.customer as string;

        const user = await db.user.findFirst({
          where: { stripeCustomerId: customerId },
        });

        if (user) {
          await db.notification.create({
            data: {
              userId: user.id,
              title: 'Échec de paiement',
              message: 'Le paiement de votre abonnement a échoué. Veuillez mettre à jour vos informations de paiement pour éviter une interruption de service.',
              type: 'info',
            },
          });

          const existingInvoice = await db.invoice.findUnique({
            where: { stripeInvoiceId: eventData.id },
          });

          if (!existingInvoice) {
            await db.invoice.create({
              data: {
                userId: user.id,
                stripeInvoiceId: eventData.id,
                amount: eventData.amount_due ?? eventData.total ?? 0,
                currency: eventData.currency || 'eur',
                status: 'failed',
                description: eventData.lines?.data?.[0]?.description || `Plan ${user.plan} - Tentative de paiement`,
                paidAt: null,
              },
            });
          }
        }
        break;
      }

      default:
        console.log(`Unhandled Stripe event type: ${event.type}`);
    }
  } catch (error) {
    console.error('Error handling Stripe webhook event:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur lors du traitement du webhook.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, received: true });
}
