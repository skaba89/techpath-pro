import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';
import { hash, compare } from 'bcryptjs';

/**
 * GET /api/settings — Get user settings/preferences
 */
export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();

    const user = await db.user.findUnique({
      where: { id: auth.userId },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        role: true,
        plan: true,
        xp: true,
        level: true,
        streak: true,
        lastActiveAt: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ success: false, message: 'Utilisateur non trouvé' }, { status: 404 });
    }

    // Get badge count
    const badgeCount = await db.badge.count({ where: { userId: auth.userId } });
    const certCount = await db.certificate.count({ where: { userId: auth.userId } });

    return NextResponse.json({
      success: true,
      settings: {
        ...user,
        badgeCount,
        certCount,
        // Default notification preferences (would come from a UserSettings model in production)
        notifications: {
          streakReminder: true,
          newModules: true,
          certificates: true,
          weeklyDigest: true,
          marketing: false,
        },
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

/**
 * PATCH /api/settings — Update user settings
 */
export async function PATCH(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();

    const body = await request.json() as {
      name?: string;
      currentPassword?: string;
      newPassword?: string;
      notifications?: {
        streakReminder?: boolean;
        newModules?: boolean;
        certificates?: boolean;
        weeklyDigest?: boolean;
        marketing?: boolean;
      };
    };

    const updateData: Record<string, unknown> = {};

    // Update name
    if (body.name && body.name.trim().length >= 2) {
      updateData.name = body.name.trim();
    }

    // Change password
    if (body.currentPassword && body.newPassword) {
      if (body.newPassword.length < 8) {
        return NextResponse.json({ success: false, message: 'Le nouveau mot de passe doit contenir au moins 8 caractères' }, { status: 400 });
      }

      const user = await db.user.findUnique({
        where: { id: auth.userId },
        select: { passwordHash: true },
      });

      if (!user) {
        return NextResponse.json({ success: false, message: 'Utilisateur non trouvé' }, { status: 404 });
      }

      const isValid = await compare(body.currentPassword, user.passwordHash);
      if (!isValid) {
        return NextResponse.json({ success: false, message: 'Mot de passe actuel incorrect' }, { status: 400 });
      }

      updateData.passwordHash = await hash(body.newPassword, 12);
    }

    // Notification preferences — validated but not yet persisted (requires UserSettings model)
    // Return explicit feedback to the user
    const hasNotificationPrefs = body.notifications !== undefined;

    if (Object.keys(updateData).length > 0) {
      const updatedUser = await db.user.update({
        where: { id: auth.userId },
        data: updateData,
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          role: true,
          plan: true,
          xp: true,
          level: true,
          streak: true,
          lastActiveAt: true,
          createdAt: true,
        },
      });

      return NextResponse.json({
        success: true,
        message: hasNotificationPrefs && Object.keys(updateData).length === 0
          ? 'Les préférences de notification seront bientôt disponibles'
          : 'Paramètres mis à jour',
        settings: updatedUser,
      });
    }

    return NextResponse.json({
      success: true,
      message: hasNotificationPrefs
        ? 'Les préférences de notification seront bientôt disponibles'
        : 'Aucune modification',
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

/**
 * DELETE /api/settings — Delete user account and all related data
 */
export async function DELETE(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();

    const body = await request.json() as { currentPassword?: string };

    if (!body.currentPassword) {
      return NextResponse.json(
        { success: false, message: 'Mot de passe requis pour confirmer la suppression' },
        { status: 400 }
      );
    }

    // Verify the user's password
    const user = await db.user.findUnique({
      where: { id: auth.userId },
      select: { passwordHash: true },
    });

    if (!user) {
      return NextResponse.json({ success: false, message: 'Utilisateur non trouvé' }, { status: 404 });
    }

    const isValid = await compare(body.currentPassword, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { success: false, message: 'Mot de passe incorrect' },
        { status: 400 }
      );
    }

    // Delete all user-related data in order (respecting foreign key constraints)
    await db.quizAttempt.deleteMany({ where: { userId: auth.userId } });
    await db.badge.deleteMany({ where: { userId: auth.userId } });
    await db.notification.deleteMany({ where: { userId: auth.userId } });
    await db.certificate.deleteMany({ where: { userId: auth.userId } });
    await db.document.deleteMany({ where: { userId: auth.userId } });
    await db.userProgress.deleteMany({ where: { userId: auth.userId } });
    await db.invoice.deleteMany({ where: { userId: auth.userId } });

    // Finally, delete the user record
    await db.user.delete({ where: { id: auth.userId } });

    return NextResponse.json({ success: true, message: 'Compte supprimé avec succès' });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
