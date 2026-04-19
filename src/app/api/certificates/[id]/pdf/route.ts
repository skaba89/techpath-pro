import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert / Mission-ready'];

/**
 * GET /api/certificates/[id]/pdf — Generate a downloadable certificate (SVG format)
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();

    const { id } = await params;

    const certificate = await db.certificate.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true } },
      },
    });

    if (!certificate) {
      return NextResponse.json({ success: false, message: 'Certificat non trouvé' }, { status: 404 });
    }

    // Only owner or admin can download
    if (certificate.userId !== auth.userId && auth.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Accès refusé' }, { status: 403 });
    }

    // Generate SVG certificate (high-quality, vector-based)
    const svg = generateCertificateSVG({
      userName: certificate.user.name,
      title: certificate.title,
      level: certificate.level,
      levelLabel: levelLabels[certificate.level] || 'N/A',
      certNumber: certificate.certNumber,
      issuedAt: certificate.issuedAt,
    });

    // Return SVG as downloadable file
    return new NextResponse(svg, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Content-Disposition': `attachment; filename="certificat-${certificate.certNumber}.svg"`,
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

function generateCertificateSVG(data: {
  userName: string;
  title: string;
  level: number;
  levelLabel: string;
  certNumber: string;
  issuedAt: Date;
}): string {
  const date = new Date(data.issuedAt).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1056 816" width="1056" height="816">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#FAFBFC;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#F0F2F5;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#C75B39;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#E07A5F;stop-opacity:1" />
    </linearGradient>
    <linearGradient id="headerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#2D3748;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#4A5568;stop-opacity:1" />
    </linearGradient>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="110%">
      <feDropShadow dx="0" dy="2" stdDeviation="6" flood-opacity="0.08"/>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1056" height="816" fill="url(#bgGrad)" rx="0"/>

  <!-- Outer border -->
  <rect x="24" y="24" width="1008" height="768" fill="none" stroke="#C75B39" stroke-width="2" rx="8" opacity="0.3"/>
  <rect x="32" y="32" width="992" height="752" fill="none" stroke="#2D3748" stroke-width="1" rx="6" opacity="0.15"/>

  <!-- Top accent bar -->
  <rect x="32" y="32" width="992" height="8" fill="url(#accentGrad)" rx="6"/>
  <rect x="32" y="36" width="992" height="4" fill="url(#accentGrad)"/>

  <!-- Logo / Brand -->
  <rect x="428" y="80" width="48" height="48" rx="10" fill="url(#accentGrad)"/>
  <text x="452" y="112" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="bold" fill="white" text-anchor="middle">TP</text>

  <!-- TechPath Pro text -->
  <text x="528" y="100" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="bold" fill="#2D3748" text-anchor="middle">
    TechPath<tspan fill="#C75B39">Pro</tspan>
  </text>
  <text x="528" y="120" font-family="Arial, Helvetica, sans-serif" font-size="11" fill="#718096" text-anchor="middle">
    De zéro à mission-ready
  </text>

  <!-- Certificate title -->
  <text x="528" y="200" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="bold" fill="#2D3748" text-anchor="middle" letter-spacing="4">
    CERTIFICAT
  </text>
  <text x="528" y="230" font-family="Arial, Helvetica, sans-serif" font-size="14" fill="#718096" text-anchor="middle" letter-spacing="2">
    D'ACCOMPLISSEMENT
  </text>

  <!-- Decorative line -->
  <line x1="378" y1="250" x2="678" y2="250" stroke="url(#accentGrad)" stroke-width="2"/>
  <circle cx="528" cy="250" r="4" fill="#C75B39"/>

  <!-- "Ce certificat est décerné à" -->
  <text x="528" y="300" font-family="Arial, Helvetica, sans-serif" font-size="14" fill="#718096" text-anchor="middle">
    Ce certificat est décerné à
  </text>

  <!-- User name -->
  <text x="528" y="355" font-family="Arial, Helvetica, sans-serif" font-size="40" font-weight="bold" fill="#2D3748" text-anchor="middle">
    ${escapeXml(data.userName)}
  </text>

  <!-- Decorative line under name -->
  <line x1="278" y1="375" x2="778" y2="375" stroke="#C75B39" stroke-width="1" opacity="0.3"/>

  <!-- "Pour avoir accompli avec succès" -->
  <text x="528" y="420" font-family="Arial, Helvetica, sans-serif" font-size="14" fill="#718096" text-anchor="middle">
    Pour avoir accompli avec succès le parcours
  </text>

  <!-- Course title -->
  <text x="528" y="465" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="bold" fill="#C75B39" text-anchor="middle">
    ${escapeXml(data.title)}
  </text>

  <!-- Level badge -->
  <rect x="428" y="490" width="200" height="36" rx="18" fill="url(#headerGrad)" filter="url(#shadow)"/>
  <text x="528" y="514" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="bold" fill="white" text-anchor="middle">
    Niveau ${data.level} — ${escapeXml(data.levelLabel)}
  </text>

  <!-- Level progress dots -->
  ${generateLevelDots(data.level)}

  <!-- Date and cert number -->
  <text x="328" y="630" font-family="Arial, Helvetica, sans-serif" font-size="12" fill="#718096" text-anchor="middle">
    Délivré le ${date}
  </text>
  <text x="728" y="630" font-family="Arial, Helvetica, sans-serif" font-size="12" fill="#718096" text-anchor="middle">
    N° ${data.certNumber}
  </text>

  <!-- Signature lines -->
  <line x1="258" y1="680" x2="398" y2="680" stroke="#CBD5E0" stroke-width="1"/>
  <text x="328" y="700" font-family="Arial, Helvetica, sans-serif" font-size="10" fill="#A0AEC0" text-anchor="middle">
    Directeur Pédagogique
  </text>

  <line x1="658" y1="680" x2="798" y2="680" stroke="#CBD5E0" stroke-width="1"/>
  <text x="728" y="700" font-family="Arial, Helvetica, sans-serif" font-size="10" fill="#A0AEC0" text-anchor="middle">
    TechPath Pro
  </text>

  <!-- Seal -->
  <circle cx="528" cy="680" r="28" fill="none" stroke="#C75B39" stroke-width="2" opacity="0.4"/>
  <circle cx="528" cy="680" r="22" fill="none" stroke="#2D3748" stroke-width="1" opacity="0.3"/>
  <text x="528" y="676" font-family="Arial, Helvetica, sans-serif" font-size="8" font-weight="bold" fill="#C75B39" text-anchor="middle">TECHPATH</text>
  <text x="528" y="688" font-family="Arial, Helvetica, sans-serif" font-size="8" font-weight="bold" fill="#2D3748" text-anchor="middle">PRO</text>

  <!-- Bottom accent bar -->
  <rect x="32" y="776" width="992" height="8" fill="url(#accentGrad)" rx="6"/>
  <rect x="32" y="776" width="992" height="4" fill="url(#accentGrad)"/>

  <!-- Verification URL -->
  <text x="528" y="748" font-family="Arial, Helvetica, sans-serif" font-size="9" fill="#A0AEC0" text-anchor="middle">
    Vérifiez l'authenticité : techpath.pro/verify/${data.certNumber}
  </text>
</svg>`;
}

function generateLevelDots(currentLevel: number): string {
  const colors = ['#6B7280', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
  let dots = '';
  for (let i = 0; i <= 5; i++) {
    const x = 428 + i * 40;
    const filled = i <= currentLevel;
    const color = filled ? colors[Math.min(i, colors.length - 1)] : '#E5E7EB';
    dots += `<circle cx="${x}" cy="560" r="12" fill="${color}" opacity="${filled ? 1 : 0.4}"/>`;
    if (filled) {
      dots += `<text x="${x}" y="564" font-family="Arial, Helvetica, sans-serif" font-size="10" font-weight="bold" fill="white" text-anchor="middle">N${i}</text>`;
    } else {
      dots += `<text x="${x}" y="564" font-family="Arial, Helvetica, sans-serif" font-size="9" fill="#9CA3AF" text-anchor="middle">N${i}</text>`;
    }
  }
  return dots;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
