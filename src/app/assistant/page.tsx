'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: string;
  name: string;
  email: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const suggestedQuestions = [
  'Explique-moi les Window Functions en SQL',
  'Quelle est la différence entre ETL et ELT ?',
  'Comment fonctionne dbt et pourquoi l\'utiliser ?',
  'Donne-moi un exercice Python sur les décorateurs',
  'Quels sont les meilleurs pratiques pour Airflow ?',
  'Comment optimiser les performances d\'un data warehouse ?',
];

export default function AssistantPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('techpath_user');
    if (!stored) { router.push('/login'); return; }
    setUser(JSON.parse(stored));

    // Set initial welcome message
    setMessages([
      {
        role: 'assistant',
        content: 'Bonjour ! 👋 Je suis votre assistant IA pédagogique TechPath Pro. Je peux vous aider avec vos parcours de formation, expliquer des concepts techniques, corriger du code, suggérer des exercices et bien plus encore.\n\nComment puis-je vous aider aujourd\'hui ?',
      },
    ]);
  }, [router]);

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
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': user.id,
        },
        body: JSON.stringify({ message: text, history }),
      });
      const data = await res.json();

      if (data.success) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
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

  if (!user) return null;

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
        <button
          onClick={() => setMessages([messages[0]])}
          className="text-sm text-text-light hover:text-accent transition"
        >
          Nouvelle conversation
        </button>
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
                <div className="whitespace-pre-wrap">{msg.content}</div>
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
              {suggestedQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(q)}
                  className="px-3 py-1.5 rounded-full bg-white border border-border text-xs text-primary hover:border-accent/30 hover:text-accent transition"
                >
                  {q}
                </button>
              ))}
            </div>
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
              placeholder="Posez votre question..."
              className="flex-1 px-4 py-3 rounded-xl border border-border bg-bg text-primary text-sm focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition resize-none min-h-[48px] max-h-[120px]"
              rows={1}
              disabled={loading}
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="px-5 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition shadow-lg shadow-accent/20 disabled:opacity-50 shrink-0"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Envoyer'
              )}
            </button>
          </div>
          <p className="text-xs text-text-light mt-2 text-center">L&apos;assistant peut faire des erreurs. Vérifiez les informations importantes.</p>
        </div>
      </div>
    </div>
  );
}
