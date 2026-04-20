import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();

    const userId = auth.userId;
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        plan: true,
        stripeCustomerId: true,
        stripeSubscriptionId: true,
        stripePriceId: true,
        stripeCurrentPeriodEnd: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Utilisateur introuvable.' },
        { status: 404 }
      );
    }

    // Get invoices
    const invoices = await db.invoice.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 12,
    });

    // Determine subscription status
    const isActive = !!user.stripeSubscriptionId &&
      !!user.stripeCurrentPeriodEnd &&
      new Date(user.stripeCurrentPeriodEnd) > new Date();

    const isTrialing = isActive && user.stripeCurrentPeriodEnd &&
      new Date(user.stripeCurrentPeriodEnd) > new Date() &&
      !!user.stripeSubscriptionId;

    return NextResponse.json({
      success: true,
      subscription: {
        plan: user.plan,
        isActive,
        isTrialing,
        currentPeriodEnd: user.stripeCurrentPeriodEnd,
        hasPaymentMethod: !!user.stripeCustomerId,
        canAccessPortal: !!user.stripeCustomerId,
        invoices: invoices.map((inv: { id: string; stripeInvoiceId: string | null; amount: number; currency: string | null; status: string | null; description: string | null; pdfUrl: string | null; paidAt: Date | null; createdAt: Date }) => ({
          id: inv.id,
          stripeInvoiceId: inv.stripeInvoiceId,
          amount: inv.amount,
          currency: inv.currency,
          status: inv.status,
          description: inv.description,
          pdfUrl: inv.pdfUrl,
          paidAt: inv.paidAt,
          createdAt: inv.createdAt,
        })),
      },
    });
  } catch (error) {
    console.error('Error fetching subscription:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur serveur.' },
      { status: 500 }
    );
  }
}
