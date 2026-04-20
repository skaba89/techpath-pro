'use client';

import { useState } from 'react';

interface ShareProgressProps {
  userName: string;
  level: number;
  xp: number;
  activePaths: string[];
  badgesCount: number;
  streak: number;
  certificatesCount: number;
  modulesCompleted: number;
}

const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert / Mission-ready'];

export default function ShareProgress({
  userName,
  level,
  xp,
  activePaths,
  badgesCount,
  streak,
  certificatesCount,
  modulesCompleted,
}: ShareProgressProps) {
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareText = `🚀 Ma progression sur TechPath Pro !

📊 Niveau ${level} (${levelLabels[level] || 'N/A'}) — ${xp.toLocaleString()} XP
🔥 ${streak} jours de streak
📚 ${modulesCompleted} modules complétés
🏅 ${badgesCount} badges obtenus
🎓 ${certificatesCount} certificat${certificatesCount !== 1 ? 's' : ''}
${activePaths.length > 0 ? `📖 Parcours : ${activePaths.join(', ')}` : ''}

Rejoignez-moi sur TechPath Pro ! #TechPathPro #FormationTech`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Ma progression TechPath Pro',
          text: shareText,
          url: window.location.origin,
        });
      } catch {
        // User cancelled share
      }
    } else {
      setShowShareMenu(true);
    }
  };

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = shareText;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleLinkedInShare = () => {
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.origin)}&summary=${encodeURIComponent(shareText)}`;
    window.open(linkedInUrl, '_blank', 'noopener,noreferrer,width=600,height=400');
  };

  return (
    <>
      <button
        onClick={handleShare}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent-light transition shadow-md hover:shadow-lg active:scale-[0.98]"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
        </svg>
        Partager ma progression
      </button>

      {/* Share menu overlay */}
      {showShareMenu && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" onClick={() => setShowShareMenu(false)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="relative bg-bg-white rounded-2xl shadow-2xl border border-border p-6 max-w-md w-full animate-scale-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-primary">Partager ma progression</h3>
              <button
                onClick={() => setShowShareMenu(false)}
                className="p-1.5 rounded-lg hover:bg-bg transition text-text-light"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Preview card */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-primary to-primary-light text-white mb-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-xl font-bold">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-bold text-lg">{userName}</div>
                  <div className="text-white/70 text-sm">TechPath Pro</div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-3">
                <div className="p-2 rounded-lg bg-white/10 text-center">
                  <div className="text-lg font-bold">N{level}</div>
                  <div className="text-[10px] text-white/60">Niveau</div>
                </div>
                <div className="p-2 rounded-lg bg-white/10 text-center">
                  <div className="text-lg font-bold">{xp.toLocaleString()}</div>
                  <div className="text-[10px] text-white/60">XP</div>
                </div>
                <div className="p-2 rounded-lg bg-white/10 text-center">
                  <div className="text-lg font-bold">🔥 {streak}</div>
                  <div className="text-[10px] text-white/60">Streak</div>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">📚 {modulesCompleted} modules</span>
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">🏅 {badgesCount} badges</span>
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">🎓 {certificatesCount} certif.</span>
              </div>
              {activePaths.length > 0 && (
                <div className="mt-2 flex items-center gap-1 flex-wrap">
                  {activePaths.slice(0, 3).map((p, i) => (
                    <span key={i} className="text-xs bg-accent/30 px-2 py-1 rounded-full">{p}</span>
                  ))}
                  {activePaths.length > 3 && (
                    <span className="text-xs text-white/60">+{activePaths.length - 3}</span>
                  )}
                </div>
              )}
            </div>

            {/* Share options */}
            <div className="space-y-3">
              {/* Copy to clipboard */}
              <button
                onClick={handleCopyToClipboard}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-border hover:border-accent/30 hover:bg-bg/50 transition text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  {copied ? (
                    <svg className="w-5 h-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  )}
                </div>
                <div>
                  <div className="text-sm font-medium text-primary">{copied ? 'Copié !' : 'Copier le texte'}</div>
                  <div className="text-xs text-text-light">Copiez et collez où vous voulez</div>
                </div>
                {copied && (
                  <span className="ml-auto text-xs text-success font-medium">✓ Copié dans le presse-papiers</span>
                )}
              </button>

              {/* LinkedIn */}
              <button
                onClick={handleLinkedInShare}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-border hover:border-[#0077B5]/30 hover:bg-[#0077B5]/5 transition text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-[#0077B5]/10 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-[#0077B5]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </div>
                <div>
                  <div className="text-sm font-medium text-primary">Partager sur LinkedIn</div>
                  <div className="text-xs text-text-light">Publiez sur votre profil professionnel</div>
                </div>
              </button>

              {/* Twitter/X */}
              <button
                onClick={() => {
                  const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
                  window.open(tweetUrl, '_blank', 'noopener,noreferrer,width=600,height=400');
                }}
                className="w-full flex items-center gap-3 p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/5 transition text-left"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </div>
                <div>
                  <div className="text-sm font-medium text-primary">Partager sur X</div>
                  <div className="text-xs text-text-light">Tweetez votre progression</div>
                </div>
              </button>
            </div>

            {/* Web Share API hint */}
            {typeof navigator !== 'undefined' && !navigator.share && (
              <p className="text-xs text-text-light text-center mt-4">
                💡 Astuce : sur mobile, utilisez le bouton &quot;Partager&quot; de votre navigateur pour plus d&apos;options.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
