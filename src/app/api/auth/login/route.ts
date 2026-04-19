import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { createToken, setSessionCookie } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ success: false, message: 'Email et mot de passe requis' }, { status: 400 });
    }

    const user = await db.user.findUnique({ where: { email } });

    if (!user) {
      return NextResponse.json({ success: false, message: 'Identifiants incorrects' }, { status: 401 });
    }

    // Check if user is suspended
    if (user.suspended) {
      return NextResponse.json({ success: false, message: 'Votre compte a été suspendu. Contactez le support.' }, { status: 403 });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ success: false, message: 'Identifiants incorrects' }, { status: 401 });
    }

    // Update lastActiveAt
    await db.user.update({
      where: { id: user.id },
      data: { lastActiveAt: new Date() },
    });

    const { passwordHash: _, ...userWithoutPassword } = user;

    // Create JWT token
    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      plan: user.plan,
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
