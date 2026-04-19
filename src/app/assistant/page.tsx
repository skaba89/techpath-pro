'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const generalQuestions = [
  'Explique-moi les Window Functions en SQL',
  'Quelle est la différence entre ETL et ELT ?',
  'Comment fonctionne dbt et pourquoi l\'utiliser ?',
  'Donne-moi un exercice Python sur les décorateurs',
  'Quels sont les meilleures pratiques pour Airflow ?',
  'Comment optimiser les performances d\'un data warehouse ?',
];

const contextQuestions: Record<string, string[]> = {
  'data-engineer': [
    'Qu\'est-ce qu\'un pipeline ETL ?',
    'Différence entre batch et streaming ?',
    'Comment concevoir un data lake ?',
  ],
  'cloud-engineer': [
    'IaC : Terraform vs CloudFormation ?',
    'Comment architecter un VPC sécurisé ?',
    'Multi-cloud : avantages et défis ?',
  ],
  'devops-platform-engineer': [
    'CI/CD : quelles bonnes pratiques ?',
    'Containers vs Serverless : quand choisir ?',
    'Comment implémenter GitOps ?',
  ],
  'sql': [
    'Comment optimiser une requête SQL lente ?',
    'Explique les jointures avec des exemples',
    'CTE vs sous-requêtes : quand utiliser ?',
  ],
  'python': [
    'List comprehension vs boucle for ?',
    'Comment utiliser les context managers ?',
    'Async/await en Python : explication',
  ],
  'dbt': [
    'Comment structurer un projet dbt ?',
    'Tests dbt : quels sont les essentiels ?',
    'dbt snapshots : comment ça marche ?',
  ],
  'default': [
    'Comment débuter dans ce domaine ?',
    'Quelles compétences sont les plus demandées ?',
    'Donne-moi un exercice pratique',
  ],
};

export default function AssistantPage() {
  const { user, loading: authLoading } = useAuth(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [limit, setLimit] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: 'Bonjour ! 👋 Je suis votre assistant IA pédagogique TechPath Pro. Je peux vous aider avec vos parcours de formation, expliquer des concepts techniques, corriger du code, suggérer des exercices et bien plus encore.\n\nComment puis-je vous aider aujourd\'hui ?',
      },
    ]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text || !user || loading) return;

    const userMessage: ChatMessage = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
      });
      const data = await res.json();

      if (data.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
        if (data.remaining !== undefined) setRemaining(data.remaining);
        if (data.limit !== undefined) setLimit(data.limit);
      } else if (data.limitReached) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `⚠️ Vous avez atteint votre limite quotidienne de ${data.limit} requêtes IA sur le plan Starter.\n\nPassez au **plan Pro** pour un accès illimité à l'assistant IA, la génération de documents, et bien plus encore !`,
        }]);
        setRemaining(0);
        setLimit(data.limit);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: 'Désolé, une erreur est survenue. Veuillez réessayer.' }]);
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Désolé, je n\'ai pas pu traiter votre demande. Veuillez réessayer.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Get contextual suggestions based on user's active paths
  const getSuggestions = () => {
    if (!user) return generalQuestions;
    // Mix general questions with context-specific ones
    const contextual = contextQuestions['default'] || [];
    return [...contextual.slice(0, 3), ...generalQuestions.slice(0, 3)];
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isLimited = user.plan === 'starter';
  const isAtLimit = remaining !== null && remaining <= 0;

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-text-light hover:text-primary transition">← Dashboard</Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white text-sm">🤖</div>
            <div>
              <h1 className="text-lg font-bold text-primary">Assistant IA</h1>
              <p className="text-xs text-success -mt-0.5">En ligne</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {/* Usage counter for starter plan */}
          {isLimited && limit !== null && (
            <div className={`text-xs px-3 py-1.5 rounded-full font-medium ${isAtLimit ? 'bg-red-100 text-red-700' : 'bg-primary/10 text-primary'}`}>
              {isAtLimit ? 'Limite atteinte' : `${remaining}/${limit} requêtes aujourd'hui`}
            </div>
          )}
          <button
            onClick={() => {
              setMessages([messages[0]]);
              setRemaining(null);
            }}
            className="text-sm text-text-light hover:text-accent transition"
          >
            Nouvelle conversation
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white text-sm shrink-0">🤖</div>
              )}
              <div
                className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-primary text-white rounded-tr-md'
                    : 'bg-white border border-border text-text rounded-tl-md'
                }`}
              >
                {/* Render markdown-like formatting */}
                <div className="whitespace-pre-wrap">
                  {msg.content.split('**').map((part, idx) =>
                    idx % 2 === 1 ? <strong key={idx}>{part}</strong> : part
                  )}
                </div>
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white text-sm shrink-0">🤖</div>
              <div className="bg-white border border-border p-4 rounded-2xl rounded-tl-md">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="shrink-0 border-t border-border bg-white/50">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4">
            <p className="text-xs text-text-light mb-3">💡 Suggestions :</p>
            <div className="flex flex-wrap gap-2">
              {getSuggestions().map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(q)}
                  disabled={isAtLimit}
                  className="px-3 py-1.5 rounded-full bg-white border border-border text-xs text-primary hover:border-accent/30 hover:text-accent transition disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Limit reached banner */}
      {isAtLimit && (
        <div className="shrink-0 bg-accent/10 border-t border-accent/20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
            <p className="text-sm text-accent font-medium">Limite quotidienne atteinte sur le plan Starter</p>
            <Link href="/subscription" className="px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold hover:bg-accent-light transition">
              Upgrade Pro →
            </Link>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="shrink-0 border-t border-border bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-end gap-3">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isAtLimit ? 'Limite quotidienne atteinte...' : 'Posez votre question...'}
              className="flex-1 px-4 py-3 rounded-xl border border-border bg-bg text-primary text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition resize-none min-h-[48px] max-h-[120px]"
              rows={1}
              disabled={loading || isAtLimit}
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim() || isAtLimit}
              className="px-5 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition shadow-lg shadow-accent/20 disabled:opacity-50 shrink-0"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Envoyer'
              )}
            </button>
          </div>
          <p className="text-xs text-text-light mt-2 text-center">
            L&apos;assistant peut faire des erreurs. Vérifiez les informations importantes.
            {isLimited && remaining !== null && !isAtLimit && ` · ${remaining}/${limit} requêtes restantes aujourd'hui`}
          </p>
        </div>
      </div>
    </div>
  );
}
