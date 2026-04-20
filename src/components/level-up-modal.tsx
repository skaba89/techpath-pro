'use client';

import { useEffect, useState, useCallback, ReactNode } from 'react';

interface LevelUpModalProps {
  newLevel: number;
  newXP: number;
  visible: boolean;
  onComplete?: () => void;
}

const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert / Mission-ready'];

// Confetti particle for level-up
function ConfettiParticle({ delay, color, x, size, angle }: { delay: number; color: string; x: number; size: number; angle: number }) {
  return (
    <div
      className="absolute animate-confetti-fall"
      style={{
        left: `${x}%`,
        animationDelay: `${delay}ms`,
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: color,
        borderRadius: size > 6 ? '2px' : '50%',
        transform: `rotate(${angle}deg)`,
      }}
    />
  );
}

const confettiColors = ['#E07A5F', '#F4A68E', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6', '#3B82F6', '#EF4444'];

// Animated XP counter
function AnimatedCounter({ target, duration = 1500 }: { target: number; duration?: number }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const startValue = Math.max(0, target - 500);

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(startValue + (target - startValue) * eased));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [target, duration]);

  return <span>{current.toLocaleString()}</span>;
}

// Glow ring animation for level badge
function GlowRing({ children }: { children: ReactNode }) {
  return (
    <div className="relative inline-flex items-center justify-center">
      {/* Outer glow pulse */}
      <div className="absolute inset-0 rounded-full bg-accent/20 animate-ping" style={{ animationDuration: '2s' }} />
      {/* Inner glow */}
      <div className="absolute inset-[-8px] rounded-full bg-gradient-to-br from-accent/30 to-warning/30 blur-xl animate-pulse" />
      {/* Sparkle ring */}
      <div className="absolute inset-[-16px] rounded-full border-2 border-accent/20 animate-spin" style={{ animationDuration: '8s' }}>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-accent" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 rounded-full bg-warning" />
      </div>
      {/* Content */}
      {children}
    </div>
  );
}

// Level-specific colors
function getLevelColor(level: number): { from: string; to: string; glow: string } {
  if (level >= 5) return { from: 'from-purple-500', to: 'to-amber-500', glow: 'shadow-purple-200' };
  if (level >= 4) return { from: 'from-amber-500', to: 'to-orange-500', glow: 'shadow-amber-200' };
  if (level >= 3) return { from: 'from-accent', to: 'to-warning', glow: 'shadow-accent/30' };
  if (level >= 2) return { from: 'from-emerald-500', to: 'to-teal-500', glow: 'shadow-emerald-200' };
  return { from: 'from-accent', to: 'to-accent-light', glow: 'shadow-accent/30' };
}

export default function LevelUpModal({ newLevel, newXP, visible, onComplete }: LevelUpModalProps) {
  const [show, setShow] = useState(false);
  const [particles, setParticles] = useState<Array<{ delay: number; color: string; x: number; size: number; angle: number }>>([]);
  const [closing, setClosing] = useState(false);

  const generateParticles = useCallback(() => {
    const p: typeof particles = [];
    for (let i = 0; i < 80; i++) {
      p.push({
        delay: Math.random() * 1000,
        color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
        x: Math.random() * 100,
        size: 4 + Math.random() * 12,
        angle: Math.random() * 360,
      });
    }
    setParticles(p);
  }, []);

  useEffect(() => {
    if (visible) {
      // Check if we already showed this level-up
      const lastShown = localStorage.getItem('techpath-last-levelup');
      if (lastShown === String(newLevel)) {
        onComplete?.();
        return;
      }

      generateParticles();
      setShow(true);
      setClosing(false);
      localStorage.setItem('techpath-last-levelup', String(newLevel));
    } else {
      setShow(false);
    }
  }, [visible, newLevel, generateParticles, onComplete]);

  const handleContinue = () => {
    setClosing(true);
    setTimeout(() => {
      setShow(false);
      setClosing(false);
      onComplete?.();
    }, 300);
  };

  if (!show) return null;

  const levelColor = getLevelColor(newLevel);

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center transition-opacity duration-300 ${closing ? 'opacity-0' : 'opacity-100'}`}>
      {/* Background overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" />

      {/* Confetti particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((p, i) => (
          <ConfettiParticle key={i} {...p} />
        ))}
      </div>

      {/* Modal content */}
      <div className={`relative z-10 text-center max-w-md mx-4 transition-all duration-300 ${closing ? 'scale-90 opacity-0' : 'animate-scale-in'}`}>
        {/* Level badge with glow */}
        <div className="mb-6">
          <GlowRing>
            <div className={`relative w-32 h-32 rounded-full bg-gradient-to-br ${levelColor.from} ${levelColor.to} flex items-center justify-center shadow-2xl ${levelColor.glow}`}>
              <div className="text-center">
                <div className="text-4xl font-black text-white">N{newLevel}</div>
              </div>
            </div>
          </GlowRing>
        </div>

        {/* Celebration text */}
        <div className="mb-8">
          <h2 className="text-3xl font-black text-white mb-2 animate-fade-in">
            🎉 Niveau supérieur !
          </h2>
          <p className="text-xl text-white/90 font-bold">
            Vous êtes maintenant <span className="text-accent">N{newLevel}</span> — {levelLabels[newLevel] || 'N/A'}
          </p>
          {newLevel >= 5 && (
            <div className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-sm font-medium animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <span>👑</span> Statut Expert atteint !
            </div>
          )}
        </div>

        {/* XP counter card */}
        <div className="bg-bg-white/95 backdrop-blur rounded-2xl p-6 shadow-2xl border border-border mb-6 animate-slide-up">
          <div className="text-sm text-text-light mb-2">Vos points XP</div>
          <div className="text-4xl font-black text-primary">
            <AnimatedCounter target={newXP} />
          </div>
          <div className="text-sm text-accent font-medium mt-2">XP</div>

          {/* Level label card */}
          <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-accent/5 to-warning/5 border border-accent/10">
            <p className="text-sm text-primary font-medium">
              {newLevel < levelLabels.length ? levelLabels[newLevel] : 'Niveau max'} — Continuez à monter !
            </p>
          </div>
        </div>

        {/* Continue button */}
        <button
          onClick={handleContinue}
          className="px-8 py-3 rounded-xl bg-accent text-white text-lg font-bold hover:bg-accent-light transition shadow-lg hover:shadow-xl active:scale-[0.98] animate-fade-in"
          style={{ animationDelay: '0.5s' }}
        >
          Continuer →
        </button>
      </div>
    </div>
  );
}
