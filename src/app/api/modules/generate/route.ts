import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import ZAI from 'z-ai-web-dev-sdk';
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from '@/lib/api-auth';
import { checkAiLimit, recordAiUsage } from '@/lib/ai-limits';

const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert / Mission-ready'];

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    // Only pro/enterprise/admin users can generate module content
    if (auth.plan === 'starter' && auth.role !== 'admin') {
      return forbiddenResponse('Génération de contenu réservée aux plans Pro et Enterprise');
    }

    // Check AI rate limit
    const limitCheck = await checkAiLimit(userId, auth.plan);
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { success: false, message: `Limite IA atteinte (${limitCheck.label}). Passez au plan Pro pour un usage illimité.` },
        { status: 429 }
      );
    }

    const { moduleId } = await request.json();
    if (!moduleId) {
      return NextResponse.json({ success: false, message: 'moduleId requis' }, { status: 400 });
    }

    const moduleData = await db.module.findUnique({
      where: { id: moduleId },
      include: { path: true },
    });

    if (!moduleData) {
      return NextResponse.json({ success: false, message: 'Module non trouvé' }, { status: 404 });
    }

    const typeLabels: Record<string, string> = {
      lesson: 'Leçon',
      exercise: 'Exercice',
      project: 'Projet',
      quiz: 'Quiz',
    };

    const systemPrompt = `Tu es un générateur de contenu pédagogique expert pour TechPath Pro. Tu génères du contenu structuré en français pour des professionnels de la tech.

Le contenu doit suivre le modèle pédagogique en 3 versions de TechPath Pro :
1. "ultra_simple" : Explication très accessible, comme si on parlait à un débutant total
2. "pratique" : Version orientée pratique avec exemples concrets et code
3. "professionnel" : Version avancée avec détails techniques, architecture et bonnes pratiques industrielles

Règles :
- Tout en français
- Contenu technique, précis et professionnel
- Utilise des exemples concrets et du code
- Réponds UNIQUEMENT en JSON valide avec cette structure :
{
  "versions": {
    "ultra_simple": { "sections": [{ "title": "...", "content": "...", "type": "text" }] },
    "pratique": { "sections": [{ "title": "...", "content": "...", "type": "text|code|exercise" }] },
    "professionnel": { "sections": [{ "title": "...", "content": "...", "type": "text|code|exercise" }] }
  },
  "quiz": [{ "question": "...", "options": ["A", "B", "C", "D"], "correct": 0, "explanation": "..." }],
  "metadata": { "wordCount": 0, "estimatedReadTime": "0 min" }
}`;

    const userPrompt = `Génère le contenu complet pour ce module :
- Parcours : ${moduleData.path.title}
- Niveau : N${moduleData.level} — ${levelLabels[moduleData.level] || 'N/A'}
- Module : ${moduleData.title}
- Type : ${typeLabels[moduleData.type] || moduleData.type}

Génère un contenu riche et détaillé avec les 3 versions pédagogiques et au moins 5 questions de quiz.`;

    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });

    const aiContent = completion.choices?.[0]?.message?.content || '';

    let content;
    try {
      const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        content = JSON.parse(jsonMatch[0]);
      } else {
        content = {
          versions: {
            ultra_simple: { sections: [{ title: moduleData.title, content: aiContent, type: 'text' }] },
            pratique: { sections: [{ title: moduleData.title, content: aiContent, type: 'text' }] },
            professionnel: { sections: [{ title: moduleData.title, content: aiContent, type: 'text' }] },
          },
          quiz: [],
          metadata: { wordCount: aiContent.split(/\s+/).length, estimatedReadTime: `${Math.ceil(aiContent.split(/\s+/).length / 200)} min` },
        };
      }
    } catch {
      content = {
        versions: {
          ultra_simple: { sections: [{ title: moduleData.title, content: aiContent, type: 'text' }] },
          pratique: { sections: [{ title: moduleData.title, content: aiContent, type: 'text' }] },
          professionnel: { sections: [{ title: moduleData.title, content: aiContent, type: 'text' }] },
        },
        quiz: [],
        metadata: { wordCount: aiContent.split(/\s+/).length, estimatedReadTime: `${Math.ceil(aiContent.split(/\s+/).length / 200)} min` },
      };
    }

    content.metadata = {
      ...content.metadata,
      generatedAt: new Date().toISOString(),
      aiModel: 'z-ai',
    };

    await db.module.update({
      where: { id: moduleId },
      data: { content: JSON.stringify(content) },
    });

    // Record AI usage
    await recordAiUsage(userId, 'module', `generate: ${moduleData.title}`);

    return NextResponse.json({ success: true, content });
  } catch (error) {
    console.error('Module generation error:', error);
    return NextResponse.json({ success: false, message: 'Erreur lors de la génération du module' }, { status: 500 });
  }
}
