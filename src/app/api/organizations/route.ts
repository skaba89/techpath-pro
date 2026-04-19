import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from '@/lib/api-auth';

/**
 * GET /api/organizations — Get user's organization + team members
 */
export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();

    // Get user with organization
    const user = await db.user.findUnique({
      where: { id: auth.userId },
      select: { organizationId: true, role: true, plan: true },
    });

    if (!user?.organizationId) {
      return NextResponse.json({
        success: true,
        organization: null,
        members: [],
        message: 'Aucune organisation associée. Passez au plan Enterprise pour accéder aux fonctionnalités équipe.',
      });
    }

    const organization = await db.organization.findUnique({
      where: { id: user.organizationId },
    });

    if (!organization) {
      return NextResponse.json({ success: false, message: 'Organisation non trouvée' }, { status: 404 });
    }

    // Get all members
    const members = await db.user.findMany({
      where: { organizationId: organization.id },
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
        _count: {
          select: { progress: true, certificates: true, badges: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    // Get team stats
    const totalProgress = await db.userProgress.count({
      where: { userId: { in: members.map((m: { id: string }) => m.id) }, status: 'completed' },
    });

    const totalCertificates = await db.certificate.count({
      where: { userId: { in: members.map((m: { id: string }) => m.id) } },
    });

    const activeThisWeek = members.filter(
      (m: { lastActiveAt: Date }) => new Date(m.lastActiveAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    ).length;

    // Get recent team reports
    const reports = await db.teamReport.findMany({
      where: { organizationId: organization.id },
      orderBy: { generatedAt: 'desc' },
      take: 5,
    });

    return NextResponse.json({
      success: true,
      organization,
      members,
      stats: {
        totalMembers: members.length,
        seats: organization.seats,
        activeThisWeek,
        totalModulesCompleted: totalProgress,
        totalCertificates,
      },
      reports,
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

/**
 * POST /api/organizations — Create organization (Enterprise only)
 */
export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    if (auth.plan !== 'enterprise' && auth.role !== 'admin') {
      return forbiddenResponse('Plan Enterprise requis pour créer une organisation');
    }

    const body = await request.json() as { name: string; slug: string; seats?: number };
    if (!body.name || !body.slug) {
      return NextResponse.json({ success: false, message: 'Nom et slug requis' }, { status: 400 });
    }

    // Check slug uniqueness
    const existing = await db.organization.findUnique({ where: { slug: body.slug } });
    if (existing) {
      return NextResponse.json({ success: false, message: 'Ce slug est déjà pris' }, { status: 400 });
    }

    const org = await db.organization.create({
      data: {
        name: body.name,
        slug: body.slug,
        seats: body.seats || 5,
      },
    });

    // Assign user to organization
    await db.user.update({
      where: { id: auth.userId },
      data: { organizationId: org.id },
    });

    return NextResponse.json({ success: true, organization: org });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
