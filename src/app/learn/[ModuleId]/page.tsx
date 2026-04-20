'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';
import { useXpToast } from '@/components/xp-toast';

interface ModuleData {
  id: string;
  title: string;
  level: number;
  type: string;
  durationMin: number;
  order: number;
  content: string | null;
  isActive: boolean;
  path: {
    id: string;
    title: string;
    slug: string;
    icon: string;
    color: string;
    modules: { id: string; level: number; order: number; title: string }[];
  };
  progress: { id: string; status: string; score: number | null; completedAt: string | null }[];
  quizAttempts: { id: string; score: number; maxScore: number; completedAt: string }[];
}

interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation?: string;
}

const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert / Mission-ready'];

export default function LearnModulePage({ params }: { params: Promise<{ ModuleId: string }> }) {
  const { user, loading: authLoading } = useAuth(true);
  const [moduleId, setModuleId] = useState<string | null>(null);
  const [moduleData, setModuleData] = useState<ModuleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const { showXpToast } = useXpToast();

  // Quiz state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizMode, setQuizMode] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [finalScore, setFinalScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  const [xpGain, setXpGain] = useState(0);

  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    params.then(p => setModuleId(p.ModuleId));
  }, [params]);

  const fetchModule = useCallback(async () => {
    if (!moduleId) return;
    try {
      const res = await fetch(`/api/modules/${moduleId}`);
      const data = await res.json();
      if (data.success) {
        setModuleData(data.module);
        // Load notes from localStorage
        const saved = localStorage.getItem(`notes-${moduleId}`);
        if (saved) setNotes(saved);
        // Parse quiz from content if present
        if (data.module.content) {
          parseQuizQuestions(data.module.content);
        }
      } else {
        setError(data.message || 'Module non trouvé');
      }
    } catch {
      setError('Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, [moduleId]);

  useEffect(() => {
    if (user && moduleId) fetchModule();
  }, [user, moduleId, fetchModule]);

  // IntersectionObserver for active section tracking
  useEffect(() => {
    if (!contentRef.current) return;
    const headings = contentRef.current.querySelectorAll('h2[id]');
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-80px 0px -60% 0px' }
    );

    headings.forEach(h => observer.observe(h));
    return () => observer.disconnect();
  }, [moduleData]);

  // Save notes to localStorage
  const saveNotes = (text: string) => {
    setNotes(text);
    if (moduleId) localStorage.setItem(`notes-${moduleId}`, text);
  };

  // Parse quiz questions from content
  const parseQuizQuestions = (content: string) => {
    try {
      const parsed = JSON.parse(content);
      // AI-generated structured content with quiz array
      if (parsed.quiz && Array.isArray(parsed.quiz) && parsed.quiz.length > 0) {
        setQuizQuestions(parsed.quiz);
        return;
      }
    } catch {
      // Not JSON, try markdown quiz block
    }
    const quizMatch = content.match(/```quiz\n([\s\S]*?)```/);
    if (!quizMatch) return;
    try {
      const parsed = JSON.parse(quizMatch[1]);
      if (Array.isArray(parsed)) setQuizQuestions(parsed);
    } catch {
      // Invalid quiz JSON, ignore
    }
  };

  // Complete module
  const handleComplete = async () => {
    if (!moduleData || completing) return;
    setCompleting(true);
    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moduleId: moduleData.id, pathId: moduleData.path.id, status: 'completed' }),
      });
      const data = await res.json();
      if (data.success) {
        setShowCelebration(true);
        const xpGain = moduleData.type === 'project' ? 50 : moduleData.type === 'quiz' ? 30 : 20;
        showXpToast(xpGain);
        setTimeout(() => setShowCelebration(false), 3000);
        fetchModule();
      }
    } catch {
      // ignore
    } finally {
      setCompleting(false);
    }
  };

  // Quiz handlers
  const handleAnswerSelect = (index: number) => {
    if (showAnswer) return;
    setSelectedAnswer(index);
    setShowAnswer(true);
    if (index === quizQuestions[currentQuestion].correct) {
      setQuizScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
      setShowAnswer(false);
    } else {
      setQuizComplete(true);
      // Calculate final score accounting for last answer
      const lastCorrect = selectedAnswer === quizQuestions[currentQuestion]?.correct;
      const score = lastCorrect ? quizScore + 1 : quizScore;
      setFinalScore(score);
      const earnedXp = quizQuestions.length > 0 ? Math.round((score / quizQuestions.length) * 40) + 10 : 10;
      setXpGain(earnedXp);
      showXpToast(earnedXp);
    }
  };

  // Render rich content
  const renderContent = (raw: string) => {
    // Check if content is AI-generated structured JSON
    try {
      const parsed = JSON.parse(raw);
      if (parsed.versions) {
        return renderStructuredContent(parsed);
      }
    } catch {
      // Not JSON, continue with markdown rendering
    }

    // Remove quiz block
    let content = raw.replace(/```quiz\n[\s\S]*?```/g, '');

    // Split into blocks
    const blocks: React.ReactNode[] = [];
    const lines = content.split('\n');
    let inCodeBlock = false;
    let codeContent = '';
    let blockIndex = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Code blocks
      if (line.startsWith('```')) {
        if (inCodeBlock) {
          blocks.push(
            <div key={`code-${blockIndex++}`} className="my-4 rounded-xl overflow-hidden border border-border">
              <div className="bg-[#1e1e2e] px-4 py-2 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <pre className="bg-[#1e1e2e] px-4 py-3 overflow-x-auto">
                <code className="text-sm text-green-300 font-mono">{codeContent.trim()}</code>
              </pre>
            </div>
          );
          codeContent = '';
          inCodeBlock = false;
        } else {
          inCodeBlock = true;
          codeContent = '';
        }
        continue;
      }

      if (inCodeBlock) {
        codeContent += line + '\n';
        continue;
      }

      // Headings
      if (line.startsWith('## ')) {
        const text = line.slice(3).trim();
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        blocks.push(
          <h2 key={`h2-${blockIndex++}`} id={id} className="text-xl font-bold text-primary mt-8 mb-3 pl-4 border-l-4 border-accent">
            {renderInlineFormatting(text)}
          </h2>
        );
        continue;
      }

      if (line.startsWith('### ')) {
        const text = line.slice(4).trim();
        blocks.push(
          <h3 key={`h3-${blockIndex++}`} className="text-lg font-bold text-primary mt-6 mb-2">
            {renderInlineFormatting(text)}
          </h3>
        );
        continue;
      }

      // Lists
      if (line.startsWith('- ') || line.startsWith('* ')) {
        const text = line.slice(2).trim();
        blocks.push(
          <div key={`li-${blockIndex++}`} className="flex items-start gap-2 my-1.5 ml-4">
            <div className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
            <span className="text-text-light text-sm leading-relaxed">{renderInlineFormatting(text)}</span>
          </div>
        );
        continue;
      }

      // Empty lines
      if (line.trim() === '') {
        blocks.push(<div key={`br-${blockIndex++}`} className="h-2" />);
        continue;
      }

      // Regular paragraphs
      blocks.push(
        <p key={`p-${blockIndex++}`} className="text-text-light text-sm leading-relaxed my-1">
          {renderInlineFormatting(line)}
        </p>
      );
    }

    return blocks;
  };

  // Inline formatting (bold, inline code)
  const renderInlineFormatting = (text: string): React.ReactNode => {
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let key = 0;

    while (remaining.length > 0) {
      const boldMatch = remaining.match(/\*\*(.*?)\*\*/);
      const codeMatch = remaining.match(/`([^`]+)`/);

      const candidates: Array<{ idx: number; len: number; node: React.ReactNode }> = [];

      if (boldMatch && boldMatch.index !== undefined) {
        candidates.push({
          idx: boldMatch.index,
          len: boldMatch[0].length,
          node: <strong key={`b-${key++}`} className="font-semibold text-primary">{boldMatch[1]}</strong>,
        });
      }

      if (codeMatch && codeMatch.index !== undefined) {
        candidates.push({
          idx: codeMatch.index,
          len: codeMatch[0].length,
          node: <code key={`c-${key++}`} className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-xs font-mono">{codeMatch[1]}</code>,
        });
      }

      if (candidates.length === 0) {
        parts.push(remaining);
        break;
      }

      const best = candidates.reduce((a, b) => a.idx < b.idx ? a : b);

      if (best.idx > 0) {
        parts.push(remaining.slice(0, best.idx));
      }
      parts.push(best.node);
      remaining = remaining.slice(best.idx + best.len);
    }

    return parts;
  };

  // Render structured AI-generated content (3-version pedagogical model)
  const renderStructuredContent = (parsed: { versions?: Record<string, { sections: Array<{ title: string; content: string; type: string }> }>; quiz?: QuizQuestion[] }) => {
    const blocks: React.ReactNode[] = [];
    let blockIndex = 0;

    const versionOrder = ['ultra_simple', 'pratique', 'professionnel'];
    const versionLabels: Record<string, { title: string; icon: string; color: string; desc: string }> = {
      ultra_simple: { title: 'Version Ultra Simple', icon: '🌱', color: '#10B981', desc: 'Explication accessible pour débutants' },
      pratique: { title: 'Version Pratique', icon: '🔧', color: '#3B82F6', desc: 'Orientée pratique avec exemples concrets' },
      professionnel: { title: 'Version Professionnelle', icon: '🏗️', color: '#8B5CF6', desc: 'Avancée avec architecture et bonnes pratiques' },
    };

    for (const versionKey of versionOrder) {
      const version = parsed.versions?.[versionKey];
      if (!version?.sections) continue;
      const meta = versionLabels[versionKey];

      // Version header
      blocks.push(
        <div key={`version-header-${blockIndex++}`} className="mt-8 mb-4 p-4 rounded-xl" style={{ backgroundColor: `${meta.color}10`, borderLeft: `4px solid ${meta.color}` }}>
          <div className="flex items-center gap-2">
            <span className="text-xl">{meta.icon}</span>
            <h2 className="text-lg font-bold" style={{ color: meta.color }}>{meta.title}</h2>
          </div>
          <p className="text-xs text-text-light mt-1">{meta.desc}</p>
        </div>
      );

      // Sections
      for (const section of version.sections) {
        const id = section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        blocks.push(
          <h3 key={`sh-${blockIndex++}`} id={id} className="text-lg font-bold text-primary mt-6 mb-2 pl-4 border-l-4 border-accent">
            {section.title}
          </h3>
        );

        if (section.type === 'code') {
          blocks.push(
            <div key={`code-${blockIndex++}`} className="my-4 rounded-xl overflow-hidden border border-border">
              <div className="bg-[#1e1e2e] px-4 py-2 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <pre className="bg-[#1e1e2e] px-4 py-3 overflow-x-auto">
                <code className="text-sm text-green-300 font-mono">{section.content}</code>
              </pre>
            </div>
          );
        } else if (section.type === 'exercise') {
          blocks.push(
            <div key={`ex-${blockIndex++}`} className="my-4 p-4 rounded-xl bg-accent/5 border border-accent/20">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-accent font-bold text-sm">🎯 Exercice</span>
              </div>
              <div className="text-sm text-text-light leading-relaxed whitespace-pre-wrap">{section.content}</div>
            </div>
          );
        } else {
          // Text content - render as markdown-like
          const contentLines = section.content.split('\n');
          for (const line of contentLines) {
            if (line.trim() === '') {
              blocks.push(<div key={`br-${blockIndex++}`} className="h-2" />);
            } else if (line.startsWith('- ') || line.startsWith('* ')) {
              blocks.push(
                <div key={`li-${blockIndex++}`} className="flex items-start gap-2 my-1.5 ml-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                  <span className="text-text-light text-sm leading-relaxed">{renderInlineFormatting(line.slice(2).trim())}</span>
                </div>
              );
            } else {
              blocks.push(
                <p key={`p-${blockIndex++}`} className="text-text-light text-sm leading-relaxed my-1">
                  {renderInlineFormatting(line)}
                </p>
              );
            }
          }
        }
      }
    }

    return blocks;
  };

  // Get table of contents
  const getTableOfContents = () => {
    if (!moduleData?.content) return [];
    const headings: { id: string; text: string }[] = [];

    // Try structured JSON content first
    try {
      const parsed = JSON.parse(moduleData.content);
      if (parsed.versions) {
        for (const [versionKey, version] of Object.entries(parsed.versions)) {
          const v = version as { sections: Array<{ title: string }> };
          if (v.sections) {
            const label = versionKey === 'ultra_simple' ? '🌱 Ultra Simple' : versionKey === 'pratique' ? '🔧 Pratique' : '🏗️ Professionnel';
            headings.push({ id: label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), text: label });
            for (const section of v.sections) {
              const id = section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
              headings.push({ id, text: `  ${section.title}` });
            }
          }
        }
        return headings;
      }
    } catch {
      // Not JSON
    }

    // Fallback to markdown headings
    const lines = moduleData.content.split('\n');
    for (const line of lines) {
      if (line.startsWith('## ')) {
        const text = line.slice(3).trim();
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        headings.push({ id, text: text.replace(/\*\*/g, '') });
      }
    }
    return headings;
  };

  // Get navigation modules (same level)
  const getLevelModules = () => {
    if (!moduleData?.path?.modules) return [];
    return moduleData.path.modules
      .filter(m => m.level === moduleData.level)
      .sort((a, b) => a.order - b.order);
  };

  const currentModuleIndex = moduleData
    ? getLevelModules().findIndex(m => m.id === moduleData.id)
    : -1;

  const prevModule = currentModuleIndex > 0 ? getLevelModules()[currentModuleIndex - 1] : null;
  const nextModule = currentModuleIndex < getLevelModules().length - 1 ? getLevelModules()[currentModuleIndex + 1] : null;

  const isCompleted = Array.isArray(moduleData?.progress) && moduleData.progress.some(p => p.status === 'completed');

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text-light">Chargement du module...</p>
        </div>
      </div>
    );
  }

  if (error || !moduleData) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-xl font-bold text-primary mb-2">{error || 'Module non trouvé'}</h2>
          <Link href="/paths" className="inline-flex items-center px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition mt-4">
            Retour aux parcours
          </Link>
        </div>
      </div>
    );
  }

  const toc = getTableOfContents();

  return (
    <div className="min-h-screen bg-bg">
      {/* Celebration overlay */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="text-center animate-scale-in">
            <div className="text-6xl mb-4">🎉</div>
            <div className="text-2xl font-bold text-primary">Module complété !</div>
            <div className="text-accent font-bold mt-2">+{xpGain || (moduleData.type === 'project' ? 50 : moduleData.type === 'quiz' ? 30 : 20)} XP</div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 bg-bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href={`/paths/${moduleData.path.slug}`} className="text-sm text-text-light hover:text-primary transition">← {moduleData.path.title}</Link>
          <div className="hidden sm:block h-5 w-px bg-border" />
          <span className="hidden sm:inline text-xs text-text-light">N{moduleData.level} · Module {currentModuleIndex + 1}/{getLevelModules().length}</span>
        </div>
        <div className="flex items-center gap-3">
          {isCompleted ? (
            <span className="px-3 py-1.5 rounded-lg bg-success/10 text-success text-xs font-medium">✅ Complété</span>
          ) : (
            <button
              onClick={handleComplete}
              disabled={completing}
              className="px-4 py-2 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent-light transition disabled:opacity-50"
            >
              {completing ? 'Enregistrement...' : '✓ Marquer comme complété'}
            </button>
          )}
        </div>
      </header>

      {/* Progress bar */}
      <div className="h-1 bg-primary/10">
        <div
          className="h-full bg-gradient-to-r from-accent to-accent-light transition-all duration-500"
          style={{ width: `${((currentModuleIndex + 1) / getLevelModules().length) * 100}%` }}
        />
      </div>

      <div className="flex">
        {/* Sidebar - Table of Contents (desktop) */}
        {toc.length > 0 && (
          <aside className="hidden lg:block w-56 shrink-0 border-r border-border p-4 sticky top-[68px] h-[calc(100vh-68px)] overflow-y-auto">
            <h3 className="text-xs font-bold text-text-light uppercase mb-3">Sur cette page</h3>
            <nav className="space-y-1">
              {toc.map(item => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`block px-3 py-1.5 rounded-lg text-xs transition truncate ${
                    activeSection === item.id
                      ? 'bg-accent/10 text-accent font-medium'
                      : 'text-text-light hover:text-primary hover:bg-bg'
                  }`}
                >
                  {item.text}
                </a>
              ))}
            </nav>
            {quizQuestions.length > 0 && !quizMode && (
              <button
                onClick={() => { setQuizMode(true); setCurrentQuestion(0); setSelectedAnswer(null); setShowAnswer(false); setQuizScore(0); setQuizComplete(false); }}
                className="mt-4 w-full py-2.5 rounded-xl bg-primary/5 text-primary text-xs font-semibold hover:bg-primary/10 transition"
              >
                🎯 Quiz ({quizQuestions.length} questions)
              </button>
            )}
          </aside>
        )}

        {/* Main content */}
        <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Module header */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-1 rounded-lg text-xs font-bold text-white" style={{ backgroundColor: moduleData.path.color }}>
                N{moduleData.level}
              </span>
              <span className="text-xs text-text-light">{moduleData.type} · {moduleData.durationMin} min</span>
              {isCompleted && <span className="text-xs text-success font-medium">✅ Complété</span>}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary mb-2">{moduleData.title}</h1>
            <div className="flex items-center gap-2 text-sm text-text-light">
              <span className="text-xl">{moduleData.path.icon}</span>
              <span>{moduleData.path.title}</span>
              <span>·</span>
              <span>{levelLabels[moduleData.level] || `Niveau ${moduleData.level}`}</span>
            </div>
          </div>

          {/* Quiz Mode */}
          {quizMode ? (
            <div className="space-y-6">
              {!quizComplete ? (
                <>
                  {/* Quiz progress */}
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex-1 h-2 rounded-full bg-primary/10">
                      <div
                        className="h-full rounded-full bg-accent transition-all"
                        style={{ width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-text-light font-medium">{currentQuestion + 1}/{quizQuestions.length}</span>
                  </div>

                  {/* Question */}
                  <div className="p-6 rounded-2xl bg-bg-white border border-border">
                    <h2 className="text-lg font-bold text-primary mb-6">{quizQuestions[currentQuestion].question}</h2>
                    <div className="space-y-3">
                      {quizQuestions[currentQuestion].options.map((opt, idx) => {
                        const isCorrect = idx === quizQuestions[currentQuestion].correct;
                        const isSelected = selectedAnswer === idx;
                        let style = 'bg-bg border-border hover:border-accent/30';
                        if (showAnswer) {
                          if (isCorrect) style = 'bg-success/10 border-success/30';
                          else if (isSelected && !isCorrect) style = 'bg-error/10 border-error/30';
                        } else if (isSelected) {
                          style = 'bg-accent/10 border-accent/30';
                        }

                        return (
                          <button
                            key={idx}
                            onClick={() => handleAnswerSelect(idx)}
                            className={`w-full text-left p-4 rounded-xl border-2 transition ${style}`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                                showAnswer && isCorrect ? 'bg-success text-white' :
                                showAnswer && isSelected && !isCorrect ? 'bg-error text-white' :
                                'bg-primary/10 text-primary'
                              }`}>
                                {String.fromCharCode(65 + idx)}
                              </div>
                              <span className="text-sm text-primary">{opt}</span>
                              {showAnswer && isCorrect && <span className="ml-auto text-success">✓</span>}
                              {showAnswer && isSelected && !isCorrect && <span className="ml-auto text-error">✗</span>}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {showAnswer && quizQuestions[currentQuestion].explanation && (
                      <div className="mt-4 p-4 rounded-xl bg-primary/5 text-sm text-text-light">
                        💡 {quizQuestions[currentQuestion].explanation}
                      </div>
                    )}

                    {showAnswer && (
                      <button
                        onClick={handleNextQuestion}
                        className="mt-4 w-full py-3 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-accent-light transition"
                      >
                        {currentQuestion < quizQuestions.length - 1 ? 'Question suivante →' : 'Voir le résultat'}
                      </button>
                    )}
                  </div>
                </>
              ) : (
                /* Quiz result */
                <div className="text-center p-8 rounded-2xl bg-bg-white border border-border">
                  <h2 className="text-2xl font-bold text-primary mb-2">
                    {finalScore === quizQuestions.length ? 'Parfait !' : finalScore >= quizQuestions.length * 0.7 ? 'Bien joué !' : 'Continuez à apprendre !'}
                  </h2>
                  <div className="text-5xl mb-4">{finalScore === quizQuestions.length ? '🏆' : finalScore >= quizQuestions.length * 0.7 ? '🎉' : '💪'}</div>
                  <p className="text-text-light mb-4">
                    Score : {finalScore}/{quizQuestions.length} ({quizQuestions.length > 0 ? Math.round((finalScore / quizQuestions.length) * 100) : 0}%)
                  </p>
                  <div className="flex items-center justify-center gap-3">
                    <button
                      onClick={() => { setQuizMode(false); setCurrentQuestion(0); setSelectedAnswer(null); setShowAnswer(false); setQuizScore(0); setQuizComplete(false); }}
                      className="px-6 py-3 rounded-xl bg-primary/5 text-primary font-semibold text-sm hover:bg-primary/10 transition"
                    >
                      Retour au contenu
                    </button>
                    <button
                      onClick={() => { setCurrentQuestion(0); setSelectedAnswer(null); setShowAnswer(false); setQuizScore(0); setQuizComplete(false); }}
                      className="px-6 py-3 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-accent-light transition"
                    >
                      Refaire le quiz
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Content mode */
            <>
              {moduleData.content ? (
                <div ref={contentRef} className="prose-custom">
                  {renderContent(moduleData.content)}
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-bg-white border border-border text-center">
                  <div className="text-4xl mb-4">📝</div>
                  <p className="text-text-light">Le contenu de ce module sera bientôt disponible.</p>
                  <p className="text-xs text-text-light mt-2">En attendant, explorez les autres modules du parcours.</p>
                </div>
              )}

              {/* Mobile quiz button */}
              {quizQuestions.length > 0 && (
                <div className="mt-8 lg:hidden">
                  <button
                    onClick={() => { setQuizMode(true); setCurrentQuestion(0); setSelectedAnswer(null); setShowAnswer(false); setQuizScore(0); setQuizComplete(false); }}
                    className="w-full py-4 rounded-xl bg-primary/5 text-primary font-semibold hover:bg-primary/10 transition"
                  >
                    🎯 Lancer le quiz ({quizQuestions.length} questions)
                  </button>
                </div>
              )}

              {/* Notes section */}
              <div className="mt-8 border-t border-border pt-6">
                <button
                  onClick={() => setShowNotes(!showNotes)}
                  className="flex items-center gap-2 text-sm font-medium text-primary hover:text-accent transition"
                >
                  📝 {showNotes ? 'Masquer' : 'Mes notes'}
                  <svg className={`w-4 h-4 transition ${showNotes ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {showNotes && (
                  <textarea
                    value={notes}
                    onChange={e => saveNotes(e.target.value)}
                    placeholder="Prenez des notes personnelles ici..."
                    className="mt-3 w-full min-h-[150px] px-4 py-3 rounded-xl border border-border bg-bg-white text-primary text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 resize-y transition"
                  />
                )}
              </div>
            </>
          )}

          {/* Navigation */}
          <div className="mt-10 pt-6 border-t border-border flex items-center justify-between gap-4">
            {prevModule ? (
              <Link
                href={`/learn/${prevModule.id}`}
                className="flex items-center gap-2 px-4 py-3 rounded-xl bg-bg-white border border-border text-sm text-primary hover:border-accent/30 transition"
              >
                ← {prevModule.title}
              </Link>
            ) : (
              <div />
            )}
            {nextModule ? (
              <Link
                href={`/learn/${nextModule.id}`}
                className="flex items-center gap-2 px-4 py-3 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent-light transition"
              >
                {nextModule.title} →
              </Link>
            ) : (
              <Link
                href={`/paths/${moduleData.path.slug}`}
                className="flex items-center gap-2 px-4 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-light transition"
              >
                Retour au parcours →
              </Link>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
