import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { createToken, setSessionCookie } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ success: false, message: 'Tous les champs sont requis' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ success: false, message: 'Le mot de passe doit contenir au moins 8 caractères' }, { status: 400 });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ success: false, message: 'Adresse email invalide' }, { status: 400 });
    }

    // Check if user already exists
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ success: false, message: 'Un compte avec cet email existe déjà' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await db.user.create({
      data: {
        name,
        email,
        passwordHash,
        plan: 'starter',
      },
    });

    const { passwordHash: _, ...userWithoutPassword } = user;

    // Create JWT token
    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      plan: user.plan,
    });

    // Create welcome notification
    await db.notification.create({
      data: {
        userId: user.id,
        title: 'Bienvenue sur TechPath Pro !',
        message: 'Découvrez vos parcours de formation et commencez à apprendre dès maintenant.',
        type: 'welcome',
      },
    });

    // Create "first steps" badge
    await db.badge.create({
      data: {
        userId: user.id,
        title: 'Premier pas',
        icon: '🌱',
        description: 'Avez créé votre compte TechPath Pro',
      },
    });

    // Create response with session cookie (token sent ONLY via httpOnly cookie)
    const response = NextResponse.json({
      success: true,
      user: userWithoutPassword,
    });

    // Set httpOnly cookie
    response.headers.set('Set-Cookie', setSessionCookie(token));

    return response;
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
