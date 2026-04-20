import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { name, email, company, message, seats } = await request.json() as {
      name?: string;
      email?: string;
      company?: string;
      message?: string;
      seats?: number;
    };

    // Validate required fields
    if (!name || !name.trim()) {
      return NextResponse.json({ success: false, message: 'Le nom est requis' }, { status: 400 });
    }
    if (!email || !email.trim() || !email.includes('@')) {
      return NextResponse.json({ success: false, message: 'Un email valide est requis' }, { status: 400 });
    }
    if (!company || !company.trim()) {
      return NextResponse.json({ success: false, message: 'Le nom de l\'entreprise est requis' }, { status: 400 });
    }
    if (!message || !message.trim()) {
      return NextResponse.json({ success: false, message: 'Le message est requis' }, { status: 400 });
    }

    // In production, this would send an email or create a CRM entry.
    // For now, we create a notification for the admin user.
    const admin = await db.user.findFirst({ where: { role: 'admin' } });
    if (admin) {
      await db.notification.create({
        data: {
          userId: admin.id,
          title: 'Nouvelle demande Enterprise',
          message: `${name} de ${company} (${email}) souhaite un devis Enterprise${seats ? ` pour ${seats} postes` : ''}. Message : ${message.substring(0, 200)}`,
          type: 'info',
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Votre demande a été envoyée avec succès. Notre équipe vous contactera sous 24h.',
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
