'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: string;
  name: string;
  email: string;
  plan: string;
}

interface ModuleData {
  id: string;
  title: string;
  type: string;
  level: number;
  durationMin: number;
  order: number;
  content: string | null;
  pathId: string;
  path: { id: string; title: string; icon: string; color: string; slug: string };
}

interface Section {
  title: string;
  content: string;
  type: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

interface ModuleContent {
  versions?: {
    ultra_simple?: { sections: Section[] };
    pratique?: { sections: Section[] };
    professionnel?: { sections: Section[] };
  };
  quiz?: QuizQuestion[];
  metadata?: {
    wordCount?: number;
    estimatedReadTime?: string;
    generatedAt?: string;
  };
}

const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert / Mission-ready'];
const typeIcons: Record<string, string> = { lesson: '📖', exercise: '🎯', project: '💻', quiz: '❓' };
const typeLabels: Record<string, string> = { lesson: 'Leçon', exercise: 'Exercice', project: 'Projet', quiz: 'Quiz' };
const versionLabels: Record<string, string> = { ultra_simple: 'Ultra-simple', pratique: 'Pratique', professionnel: 'Professionnel' };
const versionIcons: Record<string, string> = { ultra_simple: '🌱', pratique: '🔧', professionnel: '🏗️' };
const sectionTypeIcons: Record<string, string> = { text: '📝', code: '💻', exercise: '🎯', quiz: '❓', checklist: '✅' };

export default function LearnPage() {
  const router = useRouter();
  const params = useParams();
  const moduleId = params.moduleId as string;
  const [user, setUser] = useState<User | null>(null);
  const [moduleData, setModuleData] = useState<ModuleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeVersion, setActiveVersion] = useState<string>('pratique');
  const [generating, setGenerating] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [progress, setProgress] = useState<string>('not_started');
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [pathModules, setPathModules] = useState<{ id: string; title: string; order: number; level: number; type: string }[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('techpath_user');
    if (!stored) { router.push('/login'); return; }
    setUser(JSON.parse(stored));
  }, [router]);

  const fetchModule = useCallback(async (userId: string) => {
    try {
      const res = await fetch(`/api/modules/${moduleId}`, {
        headers: { 'x-user-id': userId },
      });
      const data = await res.json();
      if (data.success) {
        setModuleData(data.module);
        setPathModules(data.pathModules || []);
        setProgress(data.userProgress?.status || 'not_started');
      }
    } catch (e) {
      console.error('Failed to fetch module:', e);
    }
  }, [moduleId]);

  useEffect(() => {
    if (user) {
      fetchModule(user.id).finally(() => setLoading(false));
    }
  }, [user, fetchModule]);

  const handleGenerate = async () => {
    if (!user) return;
    setGenerating(true);
    try {
      const res = await fetch('/api/modules/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify({ moduleId }),
      });
      const data = await res.json();
      if (data.success) {
        fetchModule(user.id);
      } else {
        alert(data.message || 'Erreur lors de la génération');
      }
    } catch {
      alert('Erreur lors de la génération du contenu');
    } finally {
      setGenerating(false);
    }
  };

  const handleComplete = async () => {
    if (!user || !moduleData) return;
    setCompleting(true);
    try {
      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify({
          moduleId: moduleData.id,
          pathId: moduleData.pathId,
          status: 'completed',
          score: quizSubmitted ? quizScore : null,
        }),
      });
      setProgress('completed');
    } catch {
      alert('Erreur lors de la mise à jour');
    } finally {
      setCompleting(false);
    }
  };

  const handleQuizSubmit = () => {
    let content: ModuleContent = {};
    try { content = JSON.parse(moduleData?.content || '{}'); } catch { /* empty */ }
    const questions = content.quiz || [];
    let correct = 0;
    for (let i = 0; i < questions.length; i++) {
      if (quizAnswers[i] === questions[i].correct) correct++;
    }
    const score = Math.round((correct / questions.length) * 100);
    setQuizScore(score);
    setQuizSubmitted(true);
  };

  if (!user) return null;

  let content: ModuleContent = {};
  try { content = JSON.parse(moduleData?.content || '{}'); } catch { /* empty */ }

  const currentSections = content.versions?.[activeVersion as keyof typeof content.versions]?.sections || [];
  const quizQuestions = content.quiz || [];
  const currentModuleIndex = pathModules.findIndex(m => m.id === moduleId);
  const prevModule = currentModuleIndex > 0 ? pathModules[currentModuleIndex - 1] : null;
  const nextModule = currentModuleIndex < pathModules.length - 1 ? pathModules[currentModuleIndex + 1] : null;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text-light">Chargement du module...</p>
        </div>
      </div>
    );
  }

  if (!moduleData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="text-center">
          <div className="text-6xl mb-4">📖</div>
          <h1 className="text-2xl font-bold text-primary mb-2">Module non trouvé</h1>
          <Link href="/paths" className="text-accent hover:text-accent-light transition">← Retour aux parcours</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg flex">
      {/* Sidebar - module list */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-border transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-4 border-b border-border">
          <Link href={`/paths/${moduleData.path.slug}`} className="flex items-center gap-2 text-sm text-text-light hover:text-primary transition">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            {moduleData.path.icon} {moduleData.path.title}
          </Link>
        </div>
        <div className="overflow-y-auto h-[calc(100vh-60px)] p-3">
          {Array.from({ length: 6 }, (_, level) => (
            <div key={level} className="mb-4">
              <div className="text-xs font-bold text-text-light uppercase tracking-wider px-2 py-1.5">N{level} — {levelLabels[level]}</div>
              {pathModules.filter(m => m.level === level).map(mod => (
                <Link
                  key={mod.id}
                  href={`/learn/${mod.id}`}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition mb-0.5 ${mod.id === moduleId ? 'bg-accent/10 text-accent font-medium' : 'text-text-light hover:bg-primary/5 hover:text-primary'}`}
                >
                  <span className="text-xs">{typeIcons[mod.type] || '📖'}</span>
                  <span className="truncate">{mod.title.replace(/^N\d+\s*—\s*/, '')}</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main content */}
      <div className="flex-1 lg:ml-72">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-1.5 rounded-lg hover:bg-bg">
              <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{typeLabels[moduleData.type] || moduleData.type}</span>
            <h1 className="text-sm font-bold text-primary truncate max-w-md">{moduleData.title}</h1>
          </div>
          <div className="flex items-center gap-2">
            {progress === 'completed' ? (
              <span className="text-xs px-3 py-1.5 rounded-full bg-success/10 text-success font-medium">✅ Complété</span>
            ) : progress === 'in_progress' ? (
              <span className="text-xs px-3 py-1.5 rounded-full bg-warning/10 text-warning font-medium">🔄 En cours</span>
            ) : null}
            <span className="text-xs text-text-light hidden sm:inline">{moduleData.durationMin} min</span>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          {/* Module hero */}
          <div className="p-6 rounded-2xl text-white" style={{ background: `linear-gradient(135deg, ${moduleData.path.color}, ${moduleData.path.color}cc)` }}>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-3xl">{typeIcons[moduleData.type]}</span>
              <span className="px-3 py-1 rounded-full bg-white/20 text-sm">N{moduleData.level} — {levelLabels[moduleData.level]}</span>
            </div>
            <h1 className="text-2xl font-extrabold mb-2">{moduleData.title}</h1>
            <p className="text-white/80 text-sm">
              {moduleData.path.icon} {moduleData.path.title} · {moduleData.durationMin} min · {content.metadata?.estimatedReadTime || '~15 min de lecture'}
            </p>
          </div>

          {!moduleData.content ? (
            /* No content yet - offer generation */
            <div className="p-12 rounded-2xl bg-white border border-border text-center">
              <div className="text-6xl mb-4">🤖</div>
              <h2 className="text-xl font-bold text-primary mb-2">Contenu non encore généré</h2>
              <p className="text-text-light mb-6 max-w-md mx-auto">Générez le contenu de ce module avec l&apos;IA. Le contenu sera créé en 3 versions pédagogiques : ultra-simple, pratique et professionnel.</p>
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition shadow-lg shadow-accent/20 disabled:opacity-50"
              >
                {generating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Génération en cours...
                  </>
                ) : (
                  <>🤖 Générer le contenu avec l&apos;IA</>
                )}
              </button>
            </div>
          ) : (
            <>
              {/* Version tabs */}
              <div className="flex gap-2 overflow-x-auto pb-1">
                {Object.entries(versionLabels).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setActiveVersion(key)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${activeVersion === key ? 'bg-primary text-white shadow-lg' : 'bg-white text-text-light border border-border hover:border-primary/30'}`}
                  >
                    <span>{versionIcons[key]}</span>
                    {label}
                  </button>
                ))}
              </div>

              {/* Content sections */}
              <div className="space-y-4">
                {currentSections.map((section, i) => (
                  <div key={i} className="p-6 rounded-2xl bg-white border border-border">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">{sectionTypeIcons[section.type] || '📝'}</span>
                      <h2 className="text-lg font-bold text-primary">{section.title}</h2>
                    </div>
                    {section.type === 'code' ? (
                      <pre className="p-4 rounded-xl bg-primary text-white text-sm overflow-x-auto font-mono">
                        <code>{section.content}</code>
                      </pre>
                    ) : (
                      <div className="text-sm text-text-light leading-relaxed whitespace-pre-wrap">{section.content}</div>
                    )}
                  </div>
                ))}
              </div>

              {/* Quiz section */}
              {quizQuestions.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-primary">Quiz</h2>
                    <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-medium">{quizQuestions.length} questions</span>
                  </div>

                  {quizQuestions.map((q, qi) => (
                    <div key={qi} className="p-5 rounded-2xl bg-white border border-border">
                      <p className="font-medium text-primary mb-3">{qi + 1}. {q.question}</p>
                      <div className="space-y-2">
                        {q.options.map((opt, oi) => {
                          let optClass = 'bg-bg text-text-light border border-border hover:border-primary/30';
                          if (quizSubmitted) {
                            if (oi === q.correct) optClass = 'bg-success/10 text-success border border-success/30';
                            else if (quizAnswers[qi] === oi && oi !== q.correct) optClass = 'bg-error/10 text-error border border-error/30';
                          } else if (quizAnswers[qi] === oi) {
                            optClass = 'bg-accent/10 text-accent border border-accent/30';
                          }
                          return (
                            <button
                              key={oi}
                              onClick={() => !quizSubmitted && setQuizAnswers(prev => ({ ...prev, [qi]: oi }))}
                              disabled={quizSubmitted}
                              className={`w-full text-left px-4 py-3 rounded-xl text-sm transition ${optClass}`}
                            >
                              <span className="font-medium mr-2">{String.fromCharCode(65 + oi)}.</span> {opt}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && quizAnswers[qi] !== q.correct && (
                        <p className="mt-3 text-sm text-text-light bg-bg p-3 rounded-lg">💡 {q.explanation}</p>
                      )}
                    </div>
                  ))}

                  {!quizSubmitted ? (
                    <button
                      onClick={handleQuizSubmit}
                      disabled={Object.keys(quizAnswers).length < quizQuestions.length}
                      className="w-full py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition shadow-lg shadow-accent/20 disabled:opacity-50"
                    >
                      Valider mes réponses ({Object.keys(quizAnswers).length}/{quizQuestions.length})
                    </button>
                  ) : (
                    <div className="p-5 rounded-2xl bg-white border border-border text-center">
                      <div className="text-4xl mb-2">{quizScore >= 70 ? '🎉' : '💪'}</div>
                      <div className="text-2xl font-extrabold text-primary">{quizScore}%</div>
                      <p className="text-sm text-text-light mt-1">
                        {quizScore >= 70 ? 'Félicitations, vous avez réussi le quiz !' : 'Continuez à apprendre et réessayez.'}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Mark complete */}
              {progress !== 'completed' && (
                <div className="flex items-center justify-center gap-4 py-4">
                  <button
                    onClick={handleComplete}
                    disabled={completing}
                    className="px-8 py-3 rounded-xl bg-success text-white font-semibold hover:bg-success/90 transition shadow-lg shadow-success/20 disabled:opacity-50"
                  >
                    {completing ? 'Enregistrement...' : '✅ Marquer comme complété'}
                  </button>
                </div>
              )}
            </>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between pt-6 border-t border-border">
            {prevModule ? (
              <Link href={`/learn/${prevModule.id}`} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-border hover:border-primary/30 transition text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                Précédent
              </Link>
            ) : <div />}
            {nextModule ? (
              <Link href={`/learn/${nextModule.id}`} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent-light transition shadow-lg shadow-accent/20">
                Suivant
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </Link>
            ) : <div />}
          </div>
        </main>
      </div>
    </div>
  );
}
