import { NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const { message, history } = await request.json();

    if (!message) {
      return NextResponse.json({ success: false, message: 'Message requis' }, { status: 400 });
    }

    // Check plan limits
    if (auth.plan === 'starter') {
      // Count assistant messages this month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      // Starter plan: limited AI usage (simple check via notifications count as proxy)
      // For now, allow all plans - Stripe integration will enforce limits later
    }

    // Get user context for personalized responses
    const user = await db.user.findUnique({ where: { id: userId } });
    const progress = await db.userProgress.findMany({
      where: { userId, status: 'completed' },
      include: { module: { include: { path: true } } },
      take: 10,
      orderBy: { completedAt: 'desc' },
    });

    const activeProgress = await db.userProgress.findMany({
      where: { userId, status: 'in_progress' },
      include: { module: { include: { path: true } } },
      take: 5,
    });

    // Build context string
    const completedPaths = [...new Set(progress.map((p: { module: { path: { title: string } } }) => p.module.path.title))];
    const activePaths = [...new Set(activeProgress.map((p: { module: { path: { title: string } } }) => p.module.path.title))];
    const contextStr = `Utilisateur : ${user?.name || 'Apprenant'}
Niveau : N${user?.level || 0}
XP : ${user?.xp || 0}
Streak : ${user?.streak || 0} jours
Plan : ${user?.plan || 'starter'}
Parcours complétés : ${completedPaths.join(', ') || 'Aucun'}
Parcours en cours : ${activePaths.join(', ') || 'Aucun'}`;

    const systemPrompt = `Tu es l'assistant IA pédagogique de TechPath Pro, une plateforme de formation technique. Tu aides les apprenants dans leur parcours de formation.

Contexte de l'apprenant :
${contextStr}

Règles :
- Réponds en français
- Sois pédagogique, patient et encourageant
- Utilise des exemples concrets et du code quand c'est pertinent
- Adapte tes réponses au niveau de l'apprenant
- Si l'apprenant pose des questions hors sujet, redirige-le gentiment vers sa formation
- Tu peux expliquer des concepts, corriger du code, suggérer des exercices, etc.
- Réponds de manière concise mais complète`;

    // Build messages array for the API
    const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      { role: 'system', content: systemPrompt },
    ];

    // Add conversation history
    if (history && Array.isArray(history)) {
      for (const msg of history.slice(-10)) { // Keep last 10 messages
        const role = msg.role as 'user' | 'assistant';
        if (role === 'user' || role === 'assistant') {
          messages.push({ role, content: msg.content });
        }
      }
    }

    messages.push({ role: 'user', content: message });

    // Call z-ai-web-dev-sdk
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({ messages });

    const aiResponse = completion.choices?.[0]?.message?.content || 'Désolé, je n\'ai pas pu générer une réponse. Veuillez réessayer.';

    return NextResponse.json({ success: true, response: aiResponse });
  } catch (error) {
    console.error('Assistant error:', error);
    return NextResponse.json({ success: false, message: 'Erreur de l\'assistant IA' }, { status: 500 });
  }
}
