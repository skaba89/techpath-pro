import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from '@/lib/api-auth';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    if (auth.role !== 'admin') return forbiddenResponse('Accès réservé aux administrateurs');

    const { id } = await params;
    const body = await request.json();
    const { role, plan, suspended } = body as {
      role?: string;
      plan?: string;
      suspended?: boolean;
    };

    // Validate inputs
    const validRoles = ['learner', 'instructor', 'admin'];
    const validPlans = ['starter', 'pro', 'enterprise'];
    const updateData: Record<string, unknown> = {};

    if (role !== undefined) {
      if (!validRoles.includes(role)) {
        return NextResponse.json({ success: false, message: 'Rôle invalide' }, { status: 400 });
      }
      updateData.role = role;
    }
    if (plan !== undefined) {
      if (!validPlans.includes(plan)) {
        return NextResponse.json({ success: false, message: 'Plan invalide' }, { status: 400 });
      }
      updateData.plan = plan;
    }
    if (suspended !== undefined) {
      updateData.suspended = suspended;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ success: false, message: 'Aucune modification fournie' }, { status: 400 });
    }

    // Prevent self-suspension or self-demotion
    if (id === auth.userId) {
      if (updateData.role && updateData.role !== 'admin') {
        return NextResponse.json({ success: false, message: 'Vous ne pouvez pas vous rétrograder' }, { status: 400 });
      }
      if (updateData.suspended === true) {
        return NextResponse.json({ success: false, message: 'Vous ne pouvez pas suspendre votre propre compte' }, { status: 400 });
      }
    }

    const updated = await db.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        plan: true,
        xp: true,
        level: true,
        streak: true,
        lastActiveAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    if (auth.role !== 'admin') return forbiddenResponse('Accès réservé aux administrateurs');

    const { id } = await params;

    // Prevent self-deletion
    if (id === auth.userId) {
      return NextResponse.json({ success: false, message: 'Vous ne pouvez pas supprimer votre propre compte' }, { status: 400 });
    }

    await db.user.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Utilisateur supprimé' });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
