import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const { moduleId, answers } = await request.json();

    if (!moduleId || !answers) {
      return NextResponse.json({ success: false, message: 'moduleId et answers sont requis' }, { status: 400 });
    }

    // Get module info
    const moduleData = await db.module.findUnique({ where: { id: moduleId } });
    if (!moduleData) {
      return NextResponse.json({ success: false, message: 'Module non trouvé' }, { status: 404 });
    }

    // Calculate score from answers
    const parsedAnswers = typeof answers === 'string' ? JSON.parse(answers) : answers;
    const totalQuestions = parsedAnswers.length;
    const correctAnswers = parsedAnswers.filter((a: { correct: boolean }) => a.correct).length;
    const score = Math.round((correctAnswers / totalQuestions) * 100);
    const passed = score >= 70;

    // Create or update quiz attempt
    const attempt = await db.quizAttempt.upsert({
      where: {
        userId_moduleId: { userId, moduleId },
      },
      create: {
        userId,
        moduleId,
        score: correctAnswers,
        maxScore: totalQuestions,
        answers: JSON.stringify(parsedAnswers),
      },
      update: {
        score: correctAnswers,
        maxScore: totalQuestions,
        answers: JSON.stringify(parsedAnswers),
        completedAt: new Date(),
      },
    });

    // Update user progress if passed
    if (passed) {
      await db.userProgress.upsert({
        where: {
          userId_moduleId: { userId, moduleId },
        },
        create: {
          userId,
          moduleId,
          pathId: moduleData.pathId,
          status: 'completed',
          score,
          completedAt: new Date(),
        },
        update: {
          status: 'completed',
          score,
          completedAt: new Date(),
        },
      });

      // Award XP
      const xpGain = moduleData.type === 'project' ? 50 : moduleData.type === 'quiz' ? 30 : 20;
      await db.user.update({
        where: { id: userId },
        data: {
          xp: { increment: xpGain },
          lastActiveAt: new Date(),
        },
      });
    }

    return NextResponse.json({
      success: true,
      result: {
        attemptId: attempt.id,
        score,
        correctAnswers,
        totalQuestions,
        passed,
        xpGained: passed ? (moduleData.type === 'project' ? 50 : moduleData.type === 'quiz' ? 30 : 20) : 0,
        answers: parsedAnswers,
      },
    });
  } catch (error) {
    console.error('Quiz submission error:', error);
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
