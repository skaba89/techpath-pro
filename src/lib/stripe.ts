import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2026-03-25.dahlia' as any,
  typescript: true,
});

// Price IDs for each plan
export const STRIPE_PLANS = {
  starter: {
    priceId: process.env.STRIPE_STARTER_PRICE_ID || 'price_starter_monthly',
    name: 'Starter',
    amount: 2900, // 29€ in cents
  },
  pro: {
    priceId: process.env.STRIPE_PRO_PRICE_ID || 'price_pro_monthly',
    name: 'Pro',
    amount: 5900, // 59€ in cents
  },
} as const;

export type PlanId = keyof typeof STRIPE_PLANS;
