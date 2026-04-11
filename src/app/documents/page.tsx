'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: string;
  name: string;
  email: string;
}

interface PathItem {
  id: string;
  title: string;
  icon: string;
  color: string;
  slug: string;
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

const statusLabels: Record<string, string> = {
  draft: 'Brouillon',
  generated: 'Généré',
  published: 'Publié',
};

const statusColors: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  generated: 'bg-accent/10 text-accent',
  published: 'bg-success/10 text-success',
};

const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert / Mission-ready'];

export default function DocumentsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [paths, setPaths] = useState<PathItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genForm, setGenForm] = useState({
    pathId: '',
    type: 'course_material',
    level: 0,
    topic: '',
    additionalContext: '',
  });

  useEffect(() => {
    const stored = localStorage.getItem('techpath_user');
    if (!stored) { router.push('/login'); return; }
    const parsed = JSON.parse(stored);
    setUser(parsed);
  }, [router]);

  const fetchDocuments = useCallback(async (userId: string) => {
    try {
      const res = await fetch('/api/documents', {
        headers: { 'x-user-id': userId },
      });
      const data = await res.json();
      if (data.success) setDocuments(data.documents);
    } catch (e) {
      console.error('Failed to fetch documents:', e);
    }
  }, []);

  const fetchPaths = useCallback(async () => {
    try {
      const res = await fetch('/api/paths');
      const data = await res.json();
      if (data.success) setPaths(data.paths);
    } catch (e) {
      console.error('Failed to fetch paths:', e);
    }
  }, []);

  useEffect(() => {
    if (user) {
      Promise.all([fetchDocuments(user.id), fetchPaths()]).finally(() => setLoading(false));
    }
  }, [user, fetchDocuments, fetchPaths]);

  const handleGenerate = async () => {
    if (!user || !genForm.topic) return;
    setGenerating(true);
    try {
      const res = await fetch('/api/documents/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user.id,
        },
        body: JSON.stringify(genForm),
      });
      const data = await res.json();
      if (data.success) {
        setShowGenerateDialog(false);
        setGenForm({ pathId: '', type: 'course_material', level: 0, topic: '', additionalContext: '' });
        fetchDocuments(user.id);
      } else {
        alert(data.message || 'Erreur lors de la génération');
      }
    } catch {
      alert('Erreur lors de la génération du document');
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async (docId: string) => {
    if (!user || !confirm('Supprimer ce document ?')) return;
    try {
      await fetch(`/api/documents/${docId}`, {
        method: 'DELETE',
        headers: { 'x-user-id': user.id },
      });
      fetchDocuments(user.id);
    } catch {
      alert('Erreur lors de la suppression');
    }
  };

  if (!user) return null;

  const filtered = documents.filter(doc => {
    const matchType = filterType === 'all' || doc.type === filterType;
    const matchStatus = filterStatus === 'all' || doc.status === filterStatus;
    return matchType && matchStatus;
  });

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-text-light hover:text-primary transition">← Dashboard</Link>
          <h1 className="text-lg font-bold text-primary">Mes Documents</h1>
        </div>
        <button
          onClick={() => setShowGenerateDialog(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent-light transition shadow-lg shadow-accent/20"
        >
          🤖 Générer un document
        </button>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-white text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
            >
              <option value="all">Tous les types</option>
              <option value="course_material">📖 Support de cours</option>
              <option value="exercise_sheet">🎯 Fiche d&apos;exercices</option>
              <option value="project_brief">💻 Brief de projet</option>
              <option value="study_guide">📋 Guide d&apos;étude</option>
              <option value="certificate_template">🏅 Modèle de certificat</option>
            </select>
          </div>
          <div className="flex-1">
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-white text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
            >
              <option value="all">Tous les statuts</option>
              <option value="draft">Brouillon</option>
              <option value="generated">Généré</option>
              <option value="published">Publié</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📄</div>
            <h2 className="text-xl font-bold text-primary mb-2">Aucun document</h2>
            <p className="text-text-light mb-6">Générez votre premier document avec l&apos;IA</p>
            <button
              onClick={() => setShowGenerateDialog(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition"
            >
              🤖 Générer un document
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(doc => {
              let docContent: { sections?: { title: string }[]; metadata?: { estimatedReadTime?: string; wordCount?: number } } = {};
              try {
                docContent = JSON.parse(doc.content);
              } catch { /* empty */ }

              return (
                <div key={doc.id} className="p-5 rounded-2xl bg-white border border-border hover:border-accent/30 hover:shadow-lg transition-all group">
                  <div className="flex items-start justify-between mb-3">
                    <div className="text-3xl">{typeIcons[doc.type] || '📄'}</div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[doc.status] || 'bg-gray-100 text-gray-600'}`}>
                      {statusLabels[doc.status] || doc.status}
                    </span>
                  </div>
                  <h3 className="font-bold text-primary text-sm group-hover:text-accent transition line-clamp-2 mb-2">{doc.title}</h3>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{typeLabels[doc.type] || doc.type}</span>
                    {doc.path && (
                      <span className="text-xs text-text-light">{doc.path.icon} {doc.path.title}</span>
                    )}
                  </div>
                  <div className="text-xs text-text-light mb-3">
                    {docContent.sections?.length || 0} sections · {docContent.metadata?.estimatedReadTime || '~10 min'}
                  </div>
                  <div className="flex items-center gap-2 pt-3 border-t border-border">
                    <Link
                      href={`/documents/${doc.id}`}
                      className="flex-1 text-center py-2 rounded-lg bg-primary/5 text-primary text-xs font-medium hover:bg-primary/10 transition"
                    >
                      Voir
                    </Link>
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="px-3 py-2 rounded-lg bg-error/5 text-error text-xs font-medium hover:bg-error/10 transition"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Generate Dialog */}
      {showGenerateDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-primary">🤖 Générer un document avec l&apos;IA</h2>
                <button onClick={() => setShowGenerateDialog(false)} className="p-2 rounded-lg hover:bg-bg transition">
                  <svg className="w-5 h-5 text-text-light" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
              <p className="text-sm text-text-light mt-1">L&apos;IA générera un contenu structuré et professionnel pour votre formation.</p>
            </div>

            <div className="p-6 space-y-5">
              {/* Document type */}
              <div>
                <label className="block text-sm font-medium text-primary mb-1.5">Type de document</label>
                <select
                  value={genForm.type}
                  onChange={e => setGenForm(f => ({ ...f, type: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
                >
                  <option value="course_material">📖 Support de cours</option>
                  <option value="exercise_sheet">🎯 Fiche d&apos;exercices</option>
                  <option value="project_brief">💻 Brief de projet</option>
                  <option value="study_guide">📋 Guide d&apos;étude</option>
                  <option value="certificate_template">🏅 Modèle de certificat</option>
                </select>
              </div>

              {/* Path */}
              <div>
                <label className="block text-sm font-medium text-primary mb-1.5">Parcours</label>
                <select
                  value={genForm.pathId}
                  onChange={e => setGenForm(f => ({ ...f, pathId: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
                >
                  <option value="">Aucun parcours spécifique</option>
                  {paths.map(p => (
                    <option key={p.id} value={p.id}>{p.icon} {p.title}</option>
                  ))}
                </select>
              </div>

              {/* Level */}
              <div>
                <label className="block text-sm font-medium text-primary mb-1.5">Niveau</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {levelLabels.map((label, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setGenForm(f => ({ ...f, level: i }))}
                      className={`p-2 rounded-xl text-center text-xs font-medium transition ${genForm.level === i ? 'bg-accent text-white' : 'bg-bg text-text-light border border-border hover:border-primary/30'}`}
                    >
                      N{i}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic */}
              <div>
                <label className="block text-sm font-medium text-primary mb-1.5">Sujet / Titre</label>
                <input
                  type="text"
                  value={genForm.topic}
                  onChange={e => setGenForm(f => ({ ...f, topic: e.target.value }))}
                  placeholder="Ex: Les Window Functions en SQL"
                  className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
                />
              </div>

              {/* Additional context */}
              <div>
                <label className="block text-sm font-medium text-primary mb-1.5">Contexte additionnel (optionnel)</label>
                <textarea
                  value={genForm.additionalContext}
                  onChange={e => setGenForm(f => ({ ...f, additionalContext: e.target.value }))}
                  placeholder="Précisez vos besoins, votre niveau, des points spécifiques à aborder..."
                  className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition min-h-[80px] resize-y"
                />
              </div>
            </div>

            <div className="p-6 border-t border-border flex items-center gap-3">
              <button
                onClick={() => setShowGenerateDialog(false)}
                className="flex-1 py-3 rounded-xl bg-bg text-primary font-medium hover:bg-border/50 transition"
              >
                Annuler
              </button>
              <button
                onClick={handleGenerate}
                disabled={generating || !genForm.topic}
                className="flex-1 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition shadow-lg shadow-accent/20 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {generating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Génération en cours...
                  </>
                ) : (
                  <>🤖 Générer avec l&apos;IA</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
