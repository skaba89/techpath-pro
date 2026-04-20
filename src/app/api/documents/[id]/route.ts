import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const { id } = await params;
    const document = await db.document.findFirst({
      where: { id, userId },
      include: { path: { select: { id: true, title: true, icon: true, color: true } } },
    });

    if (!document) {
      return NextResponse.json({ success: false, message: 'Document non trouvé' }, { status: 404 });
    }

    return NextResponse.json({ success: true, document });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const { id } = await params;
    const body = await request.json();

    // Verify ownership
    const existing = await db.document.findFirst({ where: { id, userId } });
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Document non trouvé' }, { status: 404 });
    }

    // Handle regeneration with AI
    if (body.regenerate) {
      const { checkAiLimit, recordAiUsage } = await import('@/lib/ai-limits');
      const ZAI = (await import('z-ai-web-dev-sdk')).default;

      const limitCheck = await checkAiLimit(userId, auth.plan);
      if (!limitCheck.allowed) {
        return NextResponse.json({
          success: false,
          message: `Limite quotidienne atteinte (${limitCheck.limit} requêtes/jour). Passez au plan Pro pour un accès illimité.`,
          limitReached: true,
        }, { status: 429 });
      }

      const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert / Mission-ready'];
      const pathTitle = existing.pathId ? (await db.path.findUnique({ where: { id: existing.pathId } }))?.title || 'Général' : 'Général';

      const systemPrompt = `Tu es un générateur de contenu pédagogique expert pour une plateforme de formation technique (TechPath Pro). Tu génères du contenu structuré en français.
Règles : tout en français, technique et précis, avec exemples et code. Structure en JSON : { "sections": [{ "title": "...", "content": "...", "type": "text|code|exercise|quiz|checklist" }], "metadata": { "wordCount": 0, "estimatedReadTime": "0 min" } }`;

      const userPrompt = `Régénère le contenu du document : "${existing.title}" (type: ${existing.type}, parcours: ${pathTitle}). Génère un contenu complet (min 1000 mots) avec au moins 5 sections.`;

      const zai = await ZAI.create();
      const completion = await zai.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      });

      const aiContent = completion.choices?.[0]?.message?.content || '';
      let documentContent;
      try {
        const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
        documentContent = jsonMatch ? JSON.parse(jsonMatch[0]) : {
          sections: [{ title: existing.title, content: aiContent, type: 'text' }],
          metadata: { wordCount: aiContent.split(/\s+/).length, estimatedReadTime: `${Math.ceil(aiContent.split(/\s+/).length / 200)} min` },
        };
      } catch {
        documentContent = {
          sections: [{ title: existing.title, content: aiContent, type: 'text' }],
          metadata: { wordCount: aiContent.split(/\s+/).length, estimatedReadTime: `${Math.ceil(aiContent.split(/\s+/).length / 200)} min` },
        };
      }

      documentContent.metadata = { ...documentContent.metadata, generatedAt: new Date().toISOString(), aiModel: 'z-ai' };

      const document = await db.document.update({
        where: { id },
        data: {
          content: JSON.stringify(documentContent),
          status: 'generated',
        },
        include: { path: { select: { id: true, title: true, icon: true, color: true } } },
      });

      await recordAiUsage(userId, 'document', `regenerate: ${existing.type}`);
      return NextResponse.json({ success: true, document });
    }

    // Standard update — validate status value
    const validStatuses = ['draft', 'generated', 'published'];
    if (body.status && !validStatuses.includes(body.status)) {
      return NextResponse.json({ success: false, message: 'Statut invalide. Valeurs acceptées : draft, generated, published' }, { status: 400 });
    }

    const document = await db.document.update({
      where: { id },
      data: {
        title: body.title ?? existing.title,
        content: body.content ?? existing.content,
        status: body.status ?? existing.status,
        type: body.type ?? existing.type,
      },
      include: { path: { select: { id: true, title: true, icon: true, color: true } } },
    });

    return NextResponse.json({ success: true, document });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const { id } = await params;

    // Verify ownership
    const existing = await db.document.findFirst({ where: { id, userId } });
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Document non trouvé' }, { status: 404 });
    }

    await db.document.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Document supprimé' });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
