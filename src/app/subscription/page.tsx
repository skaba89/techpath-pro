'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';

const plans = [
  {
    id: 'starter',
    name: 'Starter',
    price: '29',
    desc: 'Pour démarrer sereinement',
    features: ['3 parcours au choix', 'Exercices basiques', 'Progression tracking', 'Communauté', 'Support email', '5 documents IA/mois'],
    limits: { paths: 3, documents: 5, ai: 'limité' },
    color: '#6B7280',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '59',
    desc: 'Pour accélérer votre carrière',
    features: ['15 parcours complets', 'Assistant IA illimité', 'Projets pratiques', 'Certifications', 'Préparation entretien', 'Support prioritaire', 'Documents IA illimités', 'Accès anticipé nouveautés'],
    limits: { paths: 15, documents: -1, ai: 'illimité' },
    color: '#E07A5F',
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: '',
    desc: 'Pour les équipes et entreprises',
    features: ['Tout le plan Pro', 'Dashboard équipe', 'SSO (SAML)', 'Facturation centralisée', 'Rapports personnalisés', 'Account manager dédié', 'SLA garanti', 'API access'],
    limits: { paths: -1, documents: -1, ai: 'illimité' },
    color: '#2C3E50',
  },
];

export default function SubscriptionPage() {
  const { user, loading } = useAuth(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any>(null);
  const [loadingInvoices, setLoadingInvoices] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchSubscription = async () => {
      try {
        const res = await fetch('/api/stripe/subscription');
        const data = await res.json();
        if (data.success && data.subscription) {
          setSubscription(data.subscription);
          setInvoices(data.subscription.invoices || []);
        }
      } catch {
        console.error('Failed to fetch subscription data');
      } finally {
        setLoadingInvoices(false);
      }
    };
    fetchSubscription();
  }, [user]);

  const handleUpgrade = async (planId: string) => {
    setUpgrading(planId);
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      });
      const data = await res.json();
      if (data.success && data.url) {
        window.location.href = data.url;
      } else {
        alert(data.message || 'Erreur lors de la redirection vers Stripe');
      }
    } catch {
      alert('Erreur de connexion');
    } finally {
      setUpgrading(null);
    }
  };

  const handlePortal = async () => {
    setUpgrading('portal');
    try {
      const res = await fetch('/api/stripe/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (data.success && data.url) {
        window.location.href = data.url;
      } else {
        alert(data.message || 'Erreur lors de l\'ouverture du portail');
      }
    } catch {
      alert('Erreur de connexion');
    } finally {
      setUpgrading(null);
    }
  };

  if (loading || !user) return null;

  const currentPlan = plans.find(p => p.id === user.plan) || plans[0];

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-text-light hover:text-primary transition">← Dashboard</Link>
          <h1 className="text-lg font-bold text-primary">Mon Abonnement</h1>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Current plan */}
        <div className="p-6 rounded-2xl border-2 border-accent/30 bg-white relative overflow-hidden">
          <div className="absolute top-0 right-0 px-4 py-1 bg-accent text-white text-xs font-bold rounded-bl-xl">Plan actuel</div>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-xl" style={{ backgroundColor: currentPlan.color }}>
              {currentPlan.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-primary">Plan {currentPlan.name}</h2>
              <p className="text-text-light text-sm">{currentPlan.desc}</p>
            </div>
            <div className="ml-auto text-right">
              {currentPlan.price ? (
                <>
                  <div className="text-3xl font-extrabold text-primary">{currentPlan.price}€</div>
                  <div className="text-text-light text-sm">/mois</div>
                </>
              ) : (
                <div className="text-xl font-bold text-primary">Sur devis</div>
              )}
            </div>
          </div>
        </div>

        {/* Usage stats */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: 'Parcours accessibles', value: currentPlan.limits.paths === -1 ? 'Illimité' : `${currentPlan.limits.paths}`, icon: '📚' },
            { label: 'Documents IA/mois', value: currentPlan.limits.documents === -1 ? 'Illimité' : `${currentPlan.limits.documents}`, icon: '📄' },
            { label: 'Assistant IA', value: currentPlan.limits.ai === 'illimité' ? 'Illimité' : 'Limité', icon: '🤖' },
          ].map((stat, i) => (
            <div key={i} className="p-5 rounded-2xl bg-white border border-border text-center">
              <div className="text-3xl mb-2">{stat.icon}</div>
              <div className="text-xl font-extrabold text-primary">{stat.value}</div>
              <div className="text-xs text-text-light">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Plan comparison */}
        <div>
          <h2 className="text-xl font-bold text-primary mb-6 text-center">Comparer les plans</h2>
          <div className="grid md:grid-cols-3 gap-6 items-start">
            {plans.map((plan) => (
              <div key={plan.id} className={`p-6 rounded-2xl border-2 transition ${plan.id === user.plan ? 'border-accent bg-white shadow-xl shadow-accent/10' : 'border-border bg-white hover:border-primary/20'}`}>
                {plan.popular && <div className="inline-block px-3 py-1 bg-accent text-white text-xs font-bold rounded-full mb-3">Le plus populaire</div>}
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
                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-text-light">
                      <svg className="w-4 h-4 text-success shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      {f}
                    </li>
                  ))}
                </ul>
                {plan.id === user.plan ? (
                  <button className="w-full py-3 rounded-xl bg-primary/5 text-primary font-semibold text-sm cursor-default">Plan actuel</button>
                ) : plan.id === 'enterprise' ? (
                  <Link href="/contact" className="block w-full py-3 rounded-xl bg-primary/5 text-primary font-semibold text-sm hover:bg-primary/10 transition text-center">Nous contacter</Link>
                ) : (
                  <button
                    onClick={() => handleUpgrade(plan.id)}
                    disabled={upgrading === plan.id}
                    className="w-full py-3 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-accent-light transition shadow-lg shadow-accent/20 disabled:opacity-50"
                  >
                    {upgrading === plan.id ? 'Redirection...' : plan.price && Number(plan.price) > Number(currentPlan.price) ? 'Upgrade →' : 'Downgrade'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Billing history */}
        <div className="p-6 rounded-2xl bg-white border border-border">
          <h2 className="text-lg font-bold text-primary mb-4">Historique de facturation</h2>
          {loadingInvoices ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : invoices.length === 0 ? (
            <p className="text-text-light text-sm py-6 text-center">Aucune facture pour le moment</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 text-text-light font-medium">Date</th>
                    <th className="text-left py-2 text-text-light font-medium">Description</th>
                    <th className="text-left py-2 text-text-light font-medium">Montant</th>
                    <th className="text-left py-2 text-text-light font-medium">Statut</th>
                    <th className="text-left py-2 text-text-light font-medium">Facture</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => {
                    const formatDate = (dateStr: string) => {
                      const d = new Date(dateStr);
                      return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                    };
                    const formatAmount = (amount: number, currency: string | null) => {
                      const euros = amount / 100;
                      return euros.toLocaleString('fr-FR', { style: 'currency', currency: (currency || 'eur').toUpperCase() });
                    };
                    const statusMap: Record<string, { label: string; className: string }> = {
                      paid: { label: 'Payé', className: 'bg-success/10 text-success' },
                      pending: { label: 'En attente', className: 'bg-yellow-100 text-yellow-700' },
                      failed: { label: 'Échoué', className: 'bg-red-100 text-red-600' },
                    };
                    const statusInfo = statusMap[invoice.status || ''] || { label: invoice.status || '-', className: 'bg-gray-100 text-gray-600' };

                    return (
                      <tr key={invoice.id} className="border-b border-border/50">
                        <td className="py-3 text-primary">{formatDate(invoice.paidAt || invoice.createdAt)}</td>
                        <td className="py-3 text-text-light">{invoice.description || '-'}</td>
                        <td className="py-3 font-medium text-primary">{formatAmount(invoice.amount, invoice.currency)}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusInfo.className}`}>
                            {statusInfo.label}
                          </span>
                        </td>
                        <td className="py-3">
                          {invoice.pdfUrl ? (
                            <a
                              href={invoice.pdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-accent hover:text-accent-light transition text-xs font-medium"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M3 17v3a2 2 0 002 2h14a2 2 0 002-2v-3" /></svg>
                              Télécharger
                            </a>
                          ) : (
                            <span className="text-text-light/50 text-xs">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* FAQ */}
        <div className="p-6 rounded-2xl bg-white border border-border">
          <h2 className="text-lg font-bold text-primary mb-4">Questions fréquentes</h2>
          <div className="space-y-4">
            {[
              { q: 'Puis-je changer de plan à tout moment ?', r: 'Oui, vous pouvez upgrader ou downgrader votre plan à tout moment. Le changement sera effectif immédiatement et la facturation sera ajustée au prorata.' },
              { q: 'Comment fonctionne l\'essai gratuit ?', r: 'L\'essai gratuit de 14 jours du plan Pro vous donne accès à toutes les fonctionnalités Pro sans engagement. Aucune carte bancaire requise pour démarrer.' },
              { q: 'Quelle est la politique de remboursement ?', r: 'Nous offrons un remboursement intégral sous 30 jours si vous n\'êtes pas satisfait. Contactez notre support pour toute demande.' },
              { q: 'Les certificats sont-ils reconnus ?', r: 'Nos certificats sont reconnus par nos partenaires entreprises et valident des compétences techniques mesurables. Ils peuvent être partagés sur LinkedIn.' },
            ].map((faq, i) => (
              <div key={i} className="border-b border-border/50 pb-4 last:border-0 last:pb-0">
                <h3 className="font-medium text-primary text-sm">{faq.q}</h3>
                <p className="text-text-light text-sm mt-1">{faq.r}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
