'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: string;
  name: string;
  email: string;
}

interface DocumentItem {
  id: string;
  title: string;
  type: string;
  status: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  path: { id: string; title: string; icon: string; color: string } | null;
}

interface Section {
  title: string;
  content: string;
  type: string;
}

interface DocumentContent {
  sections: Section[];
  metadata: {
    generatedAt?: string;
    aiModel?: string;
    wordCount?: number;
    estimatedReadTime?: string;
  };
}

const typeLabels: Record<string, string> = {
  course_material: 'Support de cours',
  exercise_sheet: "Fiche d'exercices",
  project_brief: 'Brief de projet',
  study_guide: "Guide d'étude",
  certificate_template: 'Modèle de certificat',
};

const typeIcons: Record<string, string> = {
  course_material: '📖',
  exercise_sheet: '🎯',
  project_brief: '💻',
  study_guide: '📋',
  certificate_template: '🏅',
};

const sectionTypeIcons: Record<string, string> = {
  text: '📝',
  code: '💻',
  exercise: '🎯',
  quiz: '❓',
  checklist: '✅',
};

const sectionTypeLabels: Record<string, string> = {
  text: 'Contenu',
  code: 'Code',
  exercise: 'Exercice',
  quiz: 'Quiz',
  checklist: 'Checklist',
};

export default function DocumentDetailPage() {
  const router = useRouter();
  const params = useParams();
  const docId = params.id as string;
  const [user, setUser] = useState<User | null>(null);
  const [document, setDocument] = useState<DocumentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('techpath_user');
    if (!stored) { router.push('/login'); return; }
    setUser(JSON.parse(stored));
  }, [router]);

  const fetchDocument = useCallback(async (userId: string) => {
    try {
      const res = await fetch(`/api/documents/${docId}`, {
        headers: { 'x-user-id': userId },
      });
      const data = await res.json();
      if (data.success) {
        setDocument(data.document);
        setEditTitle(data.document.title);
        setEditContent(data.document.content);
      }
    } catch (e) {
      console.error('Failed to fetch document:', e);
    }
  }, [docId]);

  useEffect(() => {
    if (user) {
      fetchDocument(user.id).finally(() => setLoading(false));
    }
  }, [user, fetchDocument]);

  const handleSave = async () => {
    if (!user || !document) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/documents/${docId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user.id,
        },
        body: JSON.stringify({
          title: editTitle,
          content: editContent,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setDocument(data.document);
        setEditing(false);
      }
    } catch {
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerate = async () => {
    if (!user || !document || !confirm('Régénérer le contenu avec l\'IA ? Le contenu actuel sera remplacé.')) return;
    setRegenerating(true);
    try {
      const docContent: DocumentContent = JSON.parse(document.content);
      const res = await fetch('/api/documents/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user.id,
        },
        body: JSON.stringify({
          pathId: document.path?.id,
          type: document.type,
          topic: document.title,
        }),
      });
      const data = await res.json();
      if (data.success) {
        router.push(`/documents/${data.document.id}`);
      }
    } catch {
      alert('Erreur lors de la régénération');
    } finally {
      setRegenerating(false);
    }
  };

  const handlePublish = async () => {
    if (!user || !document) return;
    try {
      const res = await fetch(`/api/documents/${docId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user.id,
        },
        body: JSON.stringify({ status: 'published' }),
      });
      const data = await res.json();
      if (data.success) {
        setDocument(data.document);
      }
    } catch {
      alert('Erreur');
    }
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!document) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="text-center">
          <div className="text-6xl mb-4">📄</div>
          <h1 className="text-2xl font-bold text-primary mb-2">Document non trouvé</h1>
          <Link href="/documents" className="text-accent hover:text-accent-light transition">← Retour aux documents</Link>
        </div>
      </div>
    );
  }

  let docContent: DocumentContent = { sections: [], metadata: {} };
  try {
    docContent = JSON.parse(editing ? editContent : document.content);
  } catch { /* empty */ }

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/documents" className="text-sm text-text-light hover:text-primary transition">← Documents</Link>
          <h1 className="text-lg font-bold text-primary truncate max-w-md">{document.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {!editing ? (
            <>
              {document.status !== 'published' && (
                <button onClick={handlePublish} className="px-3 py-1.5 rounded-lg bg-success/10 text-success text-xs font-medium hover:bg-success/20 transition">
                  Publier
                </button>
              )}
              <button onClick={() => { setEditTitle(document.title); setEditContent(document.content); setEditing(true); }} className="px-3 py-1.5 rounded-lg bg-primary/5 text-primary text-xs font-medium hover:bg-primary/10 transition">
                ✏️ Modifier
              </button>
              <button onClick={handleRegenerate} disabled={regenerating} className="px-3 py-1.5 rounded-lg bg-accent/10 text-accent text-xs font-medium hover:bg-accent/20 transition disabled:opacity-50">
                {regenerating ? '⏳ Régénération...' : '🤖 Régénérer'}
              </button>
            </>
          ) : (
            <>
              <button onClick={() => setEditing(false)} className="px-3 py-1.5 rounded-lg bg-bg text-text-light text-xs font-medium hover:bg-border/50 transition">
                Annuler
              </button>
              <button onClick={handleSave} disabled={saving} className="px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-medium hover:bg-accent-light transition disabled:opacity-50">
                {saving ? 'Sauvegarde...' : '💾 Sauvegarder'}
              </button>
            </>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Document header */}
        <div className="p-6 rounded-2xl bg-white border border-border">
          <div className="flex items-start gap-4">
            <div className="text-4xl">{typeIcons[document.type] || '📄'}</div>
            <div className="flex-1 min-w-0">
              {editing ? (
                <input
                  type="text"
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  className="w-full text-xl font-bold text-primary px-2 py-1 rounded-lg border border-accent/30 focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              ) : (
                <h1 className="text-xl font-bold text-primary">{document.title}</h1>
              )}
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">{typeLabels[document.type] || document.type}</span>
                {document.path && (
                  <span className="text-xs text-text-light">{document.path.icon} {document.path.title}</span>
                )}
                <span className="text-xs text-text-light">Créé le {new Date(document.createdAt).toLocaleDateString('fr-FR')}</span>
                {docContent.metadata?.estimatedReadTime && (
                  <span className="text-xs text-text-light">⏱️ {docContent.metadata.estimatedReadTime}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {editing ? (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-primary">Contenu du document (JSON)</label>
            <textarea
              value={editContent}
              onChange={e => setEditContent(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-white text-primary font-mono text-xs focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition min-h-[400px] resize-y"
            />
          </div>
        ) : (
          <div className="space-y-4">
            {docContent.sections?.map((section, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white border border-border">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">{sectionTypeIcons[section.type] || '📝'}</span>
                  <h2 className="text-lg font-bold text-primary">{section.title}</h2>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/5 text-text-light">{sectionTypeLabels[section.type] || section.type}</span>
                </div>
                {section.type === 'code' ? (
                  <pre className="p-4 rounded-xl bg-primary text-white text-sm overflow-x-auto">
                    <code>{section.content}</code>
                  </pre>
                ) : section.type === 'checklist' ? (
                  <div className="space-y-2">
                    {section.content.split('\n').filter(Boolean).map((line, j) => (
                      <div key={j} className="flex items-start gap-2">
                        <div className="w-5 h-5 rounded border border-border flex items-center justify-center shrink-0 mt-0.5">
                          {line.startsWith('•') && <svg className="w-3 h-3 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                        </div>
                        <span className="text-sm text-text leading-relaxed">{line.replace(/^[•\-]\s*/, '')}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-text-light leading-relaxed whitespace-pre-wrap">{section.content}</div>
                )}
              </div>
            ))}

            {(!docContent.sections || docContent.sections.length === 0) && (
              <div className="p-8 rounded-2xl bg-white border border-border text-center">
                <p className="text-text-light">Ce document n&apos;a pas de contenu structuré.</p>
              </div>
            )}
          </div>
        )}

        {/* Metadata */}
        {docContent.metadata && !editing && (
          <div className="p-4 rounded-xl bg-primary/5 border border-border">
            <div className="flex items-center gap-4 text-xs text-text-light flex-wrap">
              {docContent.metadata.generatedAt && (
                <span>Généré le {new Date(docContent.metadata.generatedAt).toLocaleDateString('fr-FR')}</span>
              )}
              {docContent.metadata.aiModel && (
                <span>Modèle : {docContent.metadata.aiModel}</span>
              )}
              {docContent.metadata.wordCount && (
                <span>{docContent.metadata.wordCount} mots</span>
              )}
              {docContent.metadata.estimatedReadTime && (
                <span>Lecture : {docContent.metadata.estimatedReadTime}</span>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
