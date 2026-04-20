import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import ZAI from 'z-ai-web-dev-sdk';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';
import { checkAiLimit, recordAiUsage } from '@/lib/ai-limits';

const typeLabels: Record<string, string> = {
  course_material: 'Support de cours',
  exercise_sheet: "Fiche d'exercices",
  project_brief: 'Brief de projet',
  study_guide: "Guide d'étude",
  certificate_template: 'Modèle de certificat',
};

const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert / Mission-ready'];

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const { pathId, type, level, topic, additionalContext } = await request.json();

    if (!type || !topic) {
      return NextResponse.json({ success: false, message: 'Type et sujet requis' }, { status: 400 });
    }

    // Validate document type
    const validTypes = ['course_material', 'exercise_sheet', 'project_brief', 'study_guide', 'certificate_template'];
    if (!validTypes.includes(type)) {
      return NextResponse.json({ success: false, message: `Type invalide. Valeurs acceptées : ${validTypes.join(', ')}` }, { status: 400 });
    }

    // Check AI usage limits
    const limitCheck = await checkAiLimit(userId, auth.plan);
    if (!limitCheck.allowed) {
      return NextResponse.json({
        success: false,
        message: `Limite quotidienne atteinte (${limitCheck.limit} requêtes/jour sur le plan Starter). Passez au plan Pro pour un accès illimité.`,
        limitReached: true,
      }, { status: 429 });
    }

    // Validate pathId if provided
    let pathInfo = null;
    if (pathId) {
      pathInfo = await db.path.findUnique({ where: { id: pathId } });
      if (!pathInfo) {
        return NextResponse.json({ success: false, message: 'Parcours non trouvé' }, { status: 400 });
      }
    }

    const pathTitle = pathInfo?.title || 'Général';
    const levelLabel = level !== undefined && level !== null ? `N${level} — ${levelLabels[level] || 'N/A'}` : 'Tous niveaux';
    const typeLabel = typeLabels[type] || type;

    // Build prompt for AI
    const systemPrompt = `Tu es un générateur de contenu pédagogique expert pour une plateforme de formation technique (TechPath Pro). Tu génères du contenu structuré en français pour des professionnels de la tech.

Règles :
- Tout le contenu doit être en français
- Le contenu doit être technique, précis et professionnel
- Utilise des exemples concrets et du code quand c'est pertinent
- Structure le contenu en sections avec des titres clairs
- Chaque section a un type : "text", "code", "exercise", "quiz", ou "checklist"
- Réponds UNIQUEMENT en JSON valide avec la structure suivante :
{
  "sections": [
    {
      "title": "Titre de section",
      "content": "Contenu détaillé de la section...",
      "type": "text"
    }
  ],
  "metadata": {
    "wordCount": 0,
    "estimatedReadTime": "0 min"
  }
}

Types de documents :
- course_material : Support de cours structuré avec théorie, exemples de code et résumé
- exercise_sheet : Fiche d'exercices avec énoncés, indices et solutions détaillées
- project_brief : Brief de projet avec contexte, objectifs, livrables et critères d'évaluation
- study_guide : Guide d'étude avec points clés, checklist de révision et conseils
- certificate_template : Modèle de certificat avec compétences validées`;

    const userPrompt = `Génère un document de type "${typeLabel}" pour :
- Parcours : ${pathTitle}
- Niveau : ${levelLabel}
- Sujet : ${topic}
${additionalContext ? `- Contexte additionnel : ${additionalContext}` : ''}

Génère un contenu complet et détaillé (minimum 1000 mots) avec au moins 5 sections.`;

    // Call z-ai-web-dev-sdk
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });

    // Parse AI response
    const aiContent = completion.choices?.[0]?.message?.content || '';
    let documentContent;

    try {
      // Try to extract JSON from the response
      const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        documentContent = JSON.parse(jsonMatch[0]);
      } else {
        // Fallback: wrap in a simple structure
        documentContent = {
          sections: [{ title: topic, content: aiContent, type: 'text' }],
          metadata: { wordCount: aiContent.split(/\s+/).length, estimatedReadTime: `${Math.ceil(aiContent.split(/\s+/).length / 200)} min` },
        };
      }
    } catch {
      documentContent = {
        sections: [{ title: topic, content: aiContent, type: 'text' }],
        metadata: { wordCount: aiContent.split(/\s+/).length, estimatedReadTime: `${Math.ceil(aiContent.split(/\s+/).length / 200)} min` },
      };
    }

    // Add metadata
    documentContent.metadata = {
      ...documentContent.metadata,
      generatedAt: new Date().toISOString(),
      aiModel: 'z-ai',
    };

    // Create document in database
    const document = await db.document.create({
      data: {
        userId,
        pathId: pathId || null,
        title: `${typeLabel} — ${pathTitle} ${levelLabel} : ${topic}`,
        type,
        content: JSON.stringify(documentContent),
        status: 'generated',
      },
      include: { path: { select: { id: true, title: true, icon: true, color: true } } },
    });

    // Record AI usage for rate limiting
    await recordAiUsage(userId, 'document', `${type}: ${topic}`);

    return NextResponse.json({ success: true, document }, { status: 201 });
  } catch (error) {
    console.error('Document generation error:', error);
    return NextResponse.json({ success: false, message: 'Erreur lors de la génération du document' }, { status: 500 });
  }
}
