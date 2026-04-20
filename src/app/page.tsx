'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert / Mission-ready'];

const features = [
  { icon: '🎯', title: 'Parcours adaptatifs', desc: 'Un parcours unique généré par IA selon votre niveau, vos objectifs et votre rythme.' },
  { icon: '🤖', title: 'Assistant IA pédagogique', desc: 'Un coach intelligent disponible 24/7 pour vous guider, expliquer et challenger.' },
  { icon: '💻', title: 'Projets pratiques', desc: 'Des projets concrets inspirés de missions réelles pour être opérationnel dès le départ.' },
  { icon: '🏅', title: 'Certifications reconnues', desc: 'Des certificats validant vos compétences par domaine et par niveau.' },
  { icon: '📈', title: 'Progression tracking', desc: 'Suivez votre évolution en temps réel : XP, streaks, niveaux, compétences.' },
  { icon: '👥', title: 'Communauté active', desc: 'Rejoignez des milliers d\'apprenants et partagez vos avancées.' },
];

const steps = [
  { num: '01', title: 'Évaluez votre niveau', desc: 'Un diagnostic intelligent positionne votre niveau actuel et identifie vos lacunes.' },
  { num: '02', title: 'Suivez votre parcours', desc: 'Un chemin personnalisé vous guide module par module, de la théorie à la pratique.' },
  { num: '03', title: 'Décrochez votre mission', desc: 'Prêt pour le marché : projets portfolio, préparation entretien, certification.' },
];

const testimonials = [
  { name: 'Marie L.', role: 'Data Engineer @ Doctolib', text: 'En 4 mois, je suis passée de débutante en SQL à Data Engineer certifiée. Les projets pratiques font vraiment la différence.', avatar: '👩‍💻' },
  { name: 'Thomas R.', role: 'DevOps Lead @ BNP Paribas', text: 'L\'assistant IA est un game-changer. Il m\'a aidé à débloquer des concepts Kubernetes que je n\'arrivais pas à comprendre seul.', avatar: '👨‍💼' },
  { name: 'Sophie M.', role: 'Cloud Architect @ Capgemini', text: 'La préparation mission client m\'a permis de réussir mon entretien AWS avec confiance. Le parcours est vraiment mission-ready.', avatar: '👩‍🔬' },
];

const pricingPlans = [
  {
    name: 'Starter',
    price: '29',
    desc: 'Pour démarrer sereinement',
    features: ['3 parcours au choix', 'Exercices basiques', 'Progression tracking', 'Communauté', 'Support email'],
    cta: 'Commencer',
    popular: false,
  },
  {
    name: 'Pro',
    price: '59',
    desc: 'Pour accélérer votre carrière',
    features: ['15 parcours complets', 'Assistant IA illimité', 'Projets pratiques', 'Certifications', 'Préparation entretien', 'Support prioritaire', 'Accès anticipé aux nouveautés'],
    cta: 'Essai gratuit 14 jours',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: '',
    desc: 'Pour les équipes et entreprises',
    features: ['Tout le plan Pro', 'Dashboard équipe', 'SSO (SAML)', 'Facturation centralisée', 'Rapports personnalisés', 'Account manager dédié', 'SLA garanti'],
    cta: 'Nous contacter',
    popular: false,
  },
];

const categories = ['Tous', 'Data', 'Cloud', 'DevOps', 'BI', 'Langages'];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [isVisible, setIsVisible] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paths, setPaths] = useState<Array<{ id: string; slug: string; title: string; domain: string; category: string; description: string; icon: string; levelCount: number; durationWeeks: number; modulesCount: number; color: string }>>([]);
  const [pathsLoading, setPathsLoading] = useState(true);

  useEffect(() => {
    setIsVisible(true);
    fetch('/api/paths')
      .then(r => r.json())
      .then(data => {
        if (data.success && Array.isArray(data.paths)) setPaths(data.paths);
      })
      .catch(console.error)
      .finally(() => setPathsLoading(false));
  }, []);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const filteredPaths = activeCategory === 'Tous'
    ? paths
    : paths.filter(p => p.category === activeCategory);

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">TP</span>
            </div>
            <span className="text-xl font-bold text-primary">TechPath<span className="text-accent">Pro</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-text-light">
            <a href="#features" className="hover:text-primary transition">Fonctionnalités</a>
            <a href="#paths" className="hover:text-primary transition">Parcours</a>
            <a href="#pricing" className="hover:text-primary transition">Tarifs</a>
            <Link href="/login" className="hover:text-primary transition">Connexion</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden sm:inline-flex text-sm font-medium text-primary hover:text-accent transition">Se connecter</Link>
            <Link href="/register" className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-light transition shadow-lg shadow-accent/20">
              Commencer gratuitement
            </Link>
            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-primary/5 transition"
              aria-label="Menu"
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              ) : (
                <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
              )}
            </button>
          </div>
        </div>
        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-border shadow-lg">
            <div className="px-4 py-4 space-y-3">
              <a href="#features" onClick={closeMobileMenu} className="block px-4 py-3 rounded-xl text-sm font-medium text-text-light hover:bg-primary/5 hover:text-primary transition">Fonctionnalités</a>
              <a href="#paths" onClick={closeMobileMenu} className="block px-4 py-3 rounded-xl text-sm font-medium text-text-light hover:bg-primary/5 hover:text-primary transition">Parcours</a>
              <a href="#pricing" onClick={closeMobileMenu} className="block px-4 py-3 rounded-xl text-sm font-medium text-text-light hover:bg-primary/5 hover:text-primary transition">Tarifs</a>
              <Link href="/login" onClick={closeMobileMenu} className="block px-4 py-3 rounded-xl text-sm font-medium text-text-light hover:bg-primary/5 hover:text-primary transition">Se connecter</Link>
              <Link href="/register" onClick={closeMobileMenu} className="block px-4 py-3 rounded-xl bg-accent text-white text-sm font-semibold text-center hover:bg-accent-light transition">
                Commencer gratuitement
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className={`relative max-w-4xl mx-auto text-center transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            Nouveau : Parcours AI Engineer disponible
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-primary leading-tight mb-6">
            De zéro à<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent-light">mission-ready</span>
          </h1>
          <p className="text-lg sm:text-xl text-text-light max-w-2xl mx-auto mb-10 leading-relaxed">
            La plateforme de formation technique intelligente qui vous prépare aux missions les plus exigeantes.
            15 domaines, 6 niveaux, un parcours adapté par IA.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register" className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-xl bg-accent text-white font-bold text-lg hover:bg-accent-light transition shadow-xl shadow-accent/25 hover:shadow-accent/40 hover:-translate-y-0.5">
              Commencer gratuitement →
            </Link>
            <a href="#paths" className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 rounded-xl bg-white text-primary font-semibold text-lg border-2 border-border hover:border-primary/30 transition hover:-translate-y-0.5">
              Voir les parcours
            </a>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-8 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { value: '15+', label: 'Domaines techniques' },
            { value: '6', label: 'Niveaux de progression' },
            { value: '500+', label: 'Modules de formation' },
            { value: '10K+', label: 'Apprenants actifs' },
          ].map((stat, i) => (
            <div key={i} className="text-center p-6 rounded-2xl bg-white border border-border shadow-sm">
              <div className="text-3xl font-extrabold text-primary">{stat.value}</div>
              <div className="text-sm text-text-light mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-primary mb-4">Pourquoi TechPath Pro ?</h2>
            <p className="text-text-light text-lg max-w-2xl mx-auto">Une plateforme conçue par des ingénieurs pour des ingénieurs. Pas de théorie vide, du pratique mission-ready.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white border border-border hover:border-accent/30 hover:shadow-lg hover:shadow-accent/5 transition-all duration-300 group">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-lg font-bold text-primary mb-2 group-hover:text-accent transition">{f.title}</h3>
                <p className="text-text-light text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-primary mb-4">Comment ça marche ?</h2>
            <p className="text-text-light text-lg">Trois étapes pour passer de débutant à mission-ready.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <div key={i} className="relative text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent/10 text-accent font-extrabold text-2xl mb-6">{s.num}</div>
                {i < 2 && <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-accent/30 to-transparent" />}
                <h3 className="text-xl font-bold text-primary mb-3">{s.title}</h3>
                <p className="text-text-light text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Paths */}
      <section id="paths" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-primary mb-4">15 domaines stratégiques</h2>
            <p className="text-text-light text-lg">De la data au cloud, du DevOps à l'analytics — choisissez votre voie.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${activeCategory === cat ? 'bg-primary text-white' : 'bg-white text-text-light border border-border hover:border-primary/30'}`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pathsLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="p-5 rounded-2xl bg-white border border-border animate-pulse">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-gray-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-100 rounded w-full" />
                      <div className="h-3 bg-gray-100 rounded w-1/2" />
                    </div>
                  </div>
                </div>
              ))
            ) : filteredPaths.length > 0 ? (
              filteredPaths.map(p => (
                <Link
                  key={p.id}
                  href={`/paths/${p.slug}`}
                  className="p-5 rounded-2xl bg-white border border-border hover:border-accent/30 hover:shadow-lg transition-all duration-300 group"
                >
                  <div className="flex items-start gap-4">
                    <div className="text-4xl">{p.icon}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-primary group-hover:text-accent transition truncate">{p.title}</h3>
                      <p className="text-xs text-text-light mt-1 line-clamp-2">{p.description}</p>
                      <div className="flex items-center gap-3 mt-3">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{p.levelCount} niveaux</span>
                        <span className="text-xs text-text-light">{p.durationWeeks} sem.</span>
                        <span className="text-xs text-text-light">{p.modulesCount} modules</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-text-light">
                <div className="text-4xl mb-3">📚</div>
                <p>Aucun parcours disponible pour le moment</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Level progression */}
      <section className="py-20 px-4 bg-primary">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">6 niveaux de progression</h2>
          <p className="text-white/70 text-lg mb-12">De la découverte à l'expertise mission-ready</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {levelLabels.map((label, i) => (
              <div key={i} className="p-4 rounded-xl bg-white/10 border border-white/10 hover:bg-white/20 transition">
                <div className="text-3xl font-extrabold text-accent mb-2">N{i}</div>
                <div className="text-sm font-medium text-white">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-primary mb-4">Tarifs simples et transparents</h2>
            <p className="text-text-light text-lg">Commencez gratuitement, évoluez selon vos besoins.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 items-start">
            {pricingPlans.map((plan, i) => (
              <div key={i} className={`p-6 rounded-2xl border-2 ${plan.popular ? 'border-accent bg-white shadow-xl shadow-accent/10 relative' : 'border-border bg-white'}`}>
                {plan.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-accent text-white text-xs font-bold rounded-full">Le plus populaire</div>}
                <h3 className="text-xl font-bold text-primary">{plan.name}</h3>
                <p className="text-sm text-text-light mt-1">{plan.desc}</p>
                <div className="mt-4 mb-6">
                  {plan.price ? (
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold text-primary">{plan.price}€</span>
                      <span className="text-text-light">/mois</span>
                    </div>
                  ) : (
                    <div className="text-2xl font-bold text-primary">Sur devis</div>
                  )}
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-text-light">
                      <svg className="w-4 h-4 text-success shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <button className={`w-full py-3 rounded-xl font-semibold text-sm transition ${plan.popular ? 'bg-accent text-white hover:bg-accent-light shadow-lg shadow-accent/20' : 'bg-primary/5 text-primary hover:bg-primary/10'}`}>
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-primary mb-4">Ils ont accéléré leur carrière</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="p-6 rounded-2xl bg-bg border border-border">
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-3xl">{t.avatar}</div>
                  <div>
                    <div className="font-bold text-primary text-sm">{t.name}</div>
                    <div className="text-xs text-text-light">{t.role}</div>
                  </div>
                </div>
                <p className="text-sm text-text-light leading-relaxed italic">&ldquo;{t.text}&rdquo;</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center p-12 rounded-3xl bg-gradient-to-br from-primary to-primary-light text-white shadow-2xl">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">Prêt à devenir mission-ready ?</h2>
          <p className="text-white/80 text-lg mb-8">Rejoignez plus de 10 000 apprenants et accélérez votre carrière technique.</p>
          <Link href="/register" className="inline-flex items-center px-8 py-4 rounded-xl bg-accent text-white font-bold text-lg hover:bg-accent-light transition shadow-xl">
            Commencer gratuitement →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border bg-white">
        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center"><span className="text-white font-bold text-sm">TP</span></div>
              <span className="text-lg font-bold text-primary">TechPath<span className="text-accent">Pro</span></span>
            </div>
            <p className="text-sm text-text-light">La plateforme de formation technique intelligente. De zéro à mission-ready.</p>
          </div>
          <div>
            <h4 className="font-bold text-primary mb-3 text-sm">Produit</h4>
            <ul className="space-y-2 text-sm text-text-light">
              <li><a href="#features" className="hover:text-accent transition">Fonctionnalités</a></li>
              <li><a href="#paths" className="hover:text-accent transition">Parcours</a></li>
              <li><a href="#pricing" className="hover:text-accent transition">Tarifs</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-primary mb-3 text-sm">Ressources</h4>
            <ul className="space-y-2 text-sm text-text-light">
              <li>Documentation</li>
              <li>Blog</li>
              <li>Changelog</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-primary mb-3 text-sm">Légal</h4>
            <ul className="space-y-2 text-sm text-text-light">
              <li><Link href="/legal/cgu" className="hover:text-accent transition">CGU</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-accent transition">Politique de confidentialité</Link></li>
              <li><Link href="/legal/notices" className="hover:text-accent transition">Mentions légales</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-8 pt-8 border-t border-border text-center text-sm text-text-light">
          © 2026 TechPath Pro. Tous droits réservés.
        </div>
      </footer>
    </div>
  );
}
