'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [seats, setSeats] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Le nom est requis';
    if (!email.trim()) newErrors.email = 'L\'email est requis';
    else if (!email.includes('@')) newErrors.email = 'Veuillez entrer un email valide';
    if (!company.trim()) newErrors.company = 'Le nom de l\'entreprise est requis';
    if (!message.trim()) newErrors.message = 'Le message est requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          seats: seats ? parseInt(seats, 10) : undefined,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        setName('');
        setEmail('');
        setCompany('');
        setSeats('');
        setMessage('');
        setErrors({});
      } else {
        setErrors({ form: data.message || 'Une erreur est survenue' });
      }
    } catch {
      setErrors({ form: 'Erreur de connexion au serveur' });
    } finally {
      setSubmitting(false);
    }
  };

  const features = [
    { icon: '🔐', label: 'SSO / SAML' },
    { icon: '⚡', label: 'API dédiée' },
    { icon: '🎯', label: 'Support prioritaire' },
    { icon: '🏫', label: 'Formation sur site' },
  ];

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">TP</span>
            </div>
            <span className="text-xl font-bold text-primary">
              TechPath<span className="text-accent">Pro</span>
            </span>
          </Link>
          <Link
            href="/"
            className="text-sm text-text-light hover:text-primary transition"
          >
            ← Retour à l&apos;accueil
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-16 pb-12 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="absolute top-10 right-0 w-72 h-72 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="relative max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium mb-6">
            <span className="w-2 h-2 rounded-full bg-accent" />
            Plan Enterprise
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-primary leading-tight mb-4">
            Contactez notre équipe{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent-light">
              Enterprise
            </span>
          </h1>
          <p className="text-lg text-text-light max-w-xl mx-auto">
            Décrivez vos besoins et recevez un devis personnalisé sous 24h. Nos experts vous accompagnent pour déployer TechPath Pro dans votre organisation.
          </p>
        </div>
      </section>

      {/* Main content */}
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 pb-16 w-full">
        {success ? (
          <div className="max-w-lg mx-auto text-center py-12">
            <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-extrabold text-primary mb-3">Demande envoyée !</h2>
            <p className="text-text-light mb-8">
              Votre demande a été envoyée avec succès. Notre équipe vous contactera sous 24h.
            </p>
            <Link
              href="/"
              className="inline-flex items-center px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition shadow-lg shadow-accent/20"
            >
              Retour à l&apos;accueil
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-2">
              <form
                onSubmit={handleSubmit}
                className="p-6 sm:p-8 rounded-2xl bg-white border border-border shadow-sm space-y-6"
              >
                {errors.form && (
                  <div className="p-4 rounded-xl bg-error/10 text-error text-sm font-medium">
                    {errors.form}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-6">
                  {/* Name */}
                  <div className="space-y-2">
                    <label htmlFor="name" className="block text-sm font-semibold text-primary">
                      Nom complet <span className="text-accent">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => { setName(e.target.value); setErrors((prev) => ({ ...prev, name: '' })); }}
                      placeholder="Jean Dupont"
                      className={`w-full px-4 py-3 rounded-xl border bg-bg text-primary text-sm placeholder:text-text-light/50 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition ${errors.name ? 'border-error' : 'border-border'}`}
                    />
                    {errors.name && <p className="text-xs text-error mt-1">{errors.name}</p>}
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-sm font-semibold text-primary">
                      Email professionnel <span className="text-accent">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setErrors((prev) => ({ ...prev, email: '' })); }}
                      placeholder="jean@entreprise.com"
                      className={`w-full px-4 py-3 rounded-xl border bg-bg text-primary text-sm placeholder:text-text-light/50 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition ${errors.email ? 'border-error' : 'border-border'}`}
                    />
                    {errors.email && <p className="text-xs text-error mt-1">{errors.email}</p>}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  {/* Company */}
                  <div className="space-y-2">
                    <label htmlFor="company" className="block text-sm font-semibold text-primary">
                      Entreprise <span className="text-accent">*</span>
                    </label>
                    <input
                      id="company"
                      type="text"
                      value={company}
                      onChange={(e) => { setCompany(e.target.value); setErrors((prev) => ({ ...prev, company: '' })); }}
                      placeholder="Nom de l'entreprise"
                      className={`w-full px-4 py-3 rounded-xl border bg-bg text-primary text-sm placeholder:text-text-light/50 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition ${errors.company ? 'border-error' : 'border-border'}`}
                    />
                    {errors.company && <p className="text-xs text-error mt-1">{errors.company}</p>}
                  </div>

                  {/* Seats */}
                  <div className="space-y-2">
                    <label htmlFor="seats" className="block text-sm font-semibold text-primary">
                      Nombre de postes <span className="text-text-light text-xs font-normal">(optionnel)</span>
                    </label>
                    <input
                      id="seats"
                      type="number"
                      min="1"
                      value={seats}
                      onChange={(e) => setSeats(e.target.value)}
                      placeholder="Ex: 50"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary text-sm placeholder:text-text-light/50 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition"
                    />
                  </div>
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <label htmlFor="message" className="block text-sm font-semibold text-primary">
                    Message <span className="text-accent">*</span>
                  </label>
                  <textarea
                    id="message"
                    rows={5}
                    value={message}
                    onChange={(e) => { setMessage(e.target.value); setErrors((prev) => ({ ...prev, message: '' })); }}
                    placeholder="Décrivez vos besoins, le nombre d'utilisateurs, les parcours souhaités..."
                    className={`w-full px-4 py-3 rounded-xl border bg-bg text-primary text-sm placeholder:text-text-light/50 focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition resize-none ${errors.message ? 'border-error' : 'border-border'}`}
                  />
                  {errors.message && <p className="text-xs text-error mt-1">{errors.message}</p>}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-accent text-white font-bold text-sm hover:bg-accent-light transition shadow-lg shadow-accent/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Envoi en cours...
                    </>
                  ) : (
                    'Envoyer la demande'
                  )}
                </button>
              </form>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Contact info */}
              <div className="p-6 rounded-2xl bg-white border border-border shadow-sm">
                <h3 className="text-lg font-bold text-primary mb-4">Nos coordonnées</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-primary">Email</div>
                      <a href="mailto:enterprise@techpath.pro" className="text-sm text-accent hover:underline">
                        enterprise@techpath.pro
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-primary">Temps de réponse</div>
                      <div className="text-sm text-text-light">Réponse sous 24h</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enterprise features */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-primary to-primary-light text-white shadow-lg">
                <h3 className="text-lg font-bold mb-4">Avantages Enterprise</h3>
                <div className="space-y-3">
                  {features.map((f, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xl">{f.icon}</span>
                      <span className="text-sm text-white/90 font-medium">{f.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trust */}
              <div className="p-6 rounded-2xl bg-white border border-border shadow-sm text-center">
                <div className="text-3xl mb-2">🏢</div>
                <div className="text-2xl font-extrabold text-primary">200+</div>
                <div className="text-sm text-text-light">entreprises nous font confiance</div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom link */}
        <div className="text-center mt-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-text-light hover:text-primary transition"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Retour à l&apos;accueil
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border bg-white mt-auto">
        <div className="max-w-6xl mx-auto text-center text-sm text-text-light">
          © 2026 TechPath Pro. Tous droits réservés.
        </div>
      </footer>
    </div>
  );
}
