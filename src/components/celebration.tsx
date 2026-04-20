'use client';

import { useEffect, useState, useCallback } from 'react';

interface CelebrationProps {
  message?: string;
  xp?: number;
  visible: boolean;
  onComplete?: () => void;
}

// Confetti particle component
function ConfettiParticle({ delay, color, x, size }: { delay: number; color: string; x: number; size: number }) {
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
        transform: `rotate(${Math.random() * 360}deg)`,
      }}
    />
  );
}

// Animated checkmark SVG
function AnimatedCheckmark() {
  return (
    <div className="relative w-20 h-20 mx-auto mb-4">
      <svg className="w-20 h-20" viewBox="0 0 80 80">
        {/* Background circle */}
        <circle
          cx="40"
          cy="40"
          r="36"
          fill="none"
          stroke="#10B981"
          strokeWidth="3"
          className="animate-checkmark-circle"
          style={{ strokeDasharray: 226, strokeDashoffset: 226 }}
        />
        {/* Checkmark path */}
        <path
          d="M24 42 L35 53 L56 30"
          fill="none"
          stroke="#10B981"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-checkmark-path"
          style={{ strokeDasharray: 50, strokeDashoffset: 50 }}
        />
      </svg>
    </div>
  );
}

const confettiColors = ['#10B981', '#E07A5F', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6'];

export function Celebration({ message = 'Module complété !', xp, visible, onComplete }: CelebrationProps) {
  const [show, setShow] = useState(false);
  const [particles, setParticles] = useState<Array<{ delay: number; color: string; x: number; size: number }>>([]);

  const generateParticles = useCallback(() => {
    const p: typeof particles = [];
    for (let i = 0; i < 40; i++) {
      p.push({
        delay: Math.random() * 500,
        color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
        x: Math.random() * 100,
        size: 4 + Math.random() * 8,
      });
    }
    setParticles(p);
  }, []);

  useEffect(() => {
    if (visible) {
      generateParticles();
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        onComplete?.();
      }, 3000);
      return () => clearTimeout(timer);
    } else {
      setShow(false);
    }
  }, [visible, generateParticles, onComplete]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
      {/* Confetti particles */}
      <div className="absolute inset-0 overflow-hidden">
        {particles.map((p, i) => (
          <ConfettiParticle key={i} {...p} />
        ))}
      </div>

      {/* Celebration card */}
      <div className="relative bg-bg-white rounded-2xl shadow-2xl border border-border p-8 text-center animate-scale-in max-w-sm mx-4">
        <AnimatedCheckmark />
        <h3 className="text-xl font-bold text-text mb-2">{message}</h3>
        {xp !== undefined && xp > 0 && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success/10 text-success font-bold text-lg">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            +{xp} XP
          </div>
        )}
      </div>
    </div>
  );
}
