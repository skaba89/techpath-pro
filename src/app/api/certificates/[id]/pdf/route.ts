import { NextResponse } from 'next/server';
import PDFDocument from 'pdfkit';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert'];
const levelDotColors = ['#6B7280', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const ACCENT = '#C75B39';
const PRIMARY = '#2D3748';
const MUTED = '#718096';
const LIGHT = '#A0AEC0';
const BORDER = '#CBD5E0';
const DOT_EMPTY = '#E5E7EB';

/**
 * GET /api/certificates/[id]/pdf — Generate a downloadable certificate (PDF format)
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

    const pdfBuffer = await generateCertificatePDF({
      userName: certificate.user.name || 'Apprenant',
      title: certificate.title,
      level: certificate.level,
      levelLabel: levelLabels[certificate.level] || 'N/A',
      certNumber: certificate.certNumber,
      issuedAt: certificate.issuedAt,
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="certificat-${certificate.certNumber}.pdf"`,
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

async function generateCertificatePDF(data: {
  userName: string;
  title: string;
  level: number;
  levelLabel: string;
  certNumber: string;
  issuedAt: Date;
}): Promise<Uint8Array> {
  const doc = new PDFDocument({
    size: 'A4',
    layout: 'landscape',
    margins: { top: 40, bottom: 40, left: 50, right: 50 },
  });

  const chunks: Uint8Array[] = [];
  doc.on('data', (chunk: Buffer) => chunks.push(chunk));

  const pdfPromise = new Promise<Uint8Array>((resolve) => {
    doc.on('end', () => {
      const totalLength = chunks.reduce((acc, c) => acc + c.length, 0);
      const result = new Uint8Array(totalLength);
      let offset = 0;
      for (const chunk of chunks) {
        result.set(chunk, offset);
        offset += chunk.length;
      }
      resolve(result);
    });
  });

  // Page dimensions (A4 landscape): 842 x 595
  const pageW = 842;
  const pageH = 595;
  const margin = 50;

  // ─── Background ───
  doc.rect(0, 0, pageW, pageH).fill('#FAFBFC');

  // ─── Outer border (accent, rounded corners) ───
  drawRoundedRect(doc, 24, 24, pageW - 48, pageH - 48, 8);
  doc.strokeColor(ACCENT).lineWidth(2).strokeOpacity(0.3).stroke();
  doc.strokeOpacity(1);

  // ─── Inner border (primary, rounded corners) ───
  drawRoundedRect(doc, 32, 32, pageW - 64, pageH - 64, 6);
  doc.strokeColor(PRIMARY).lineWidth(1).strokeOpacity(0.15).stroke();
  doc.strokeOpacity(1);

  // ─── Top accent bar ───
  drawRoundedRect(doc, 32, 32, pageW - 64, 8, 6);
  doc.fillColor(ACCENT).fill();

  // Cover bottom corners of the accent bar
  doc.rect(32, 36, pageW - 64, 4).fill(ACCENT);

  // ─── Logo: "TP" in colored rectangle ───
  const logoX = pageW / 2 - 24;
  const logoY = 70;
  drawRoundedRect(doc, logoX, logoY, 48, 48, 10);
  doc.fillColor(ACCENT).fill();
  doc.font('Helvetica-Bold').fontSize(22).fillColor('white')
    .text('TP', logoX, logoY + 13, { width: 48, align: 'center' });

  // ─── TechPath Pro title ───
  const brandY = logoY + 10;
  doc.font('Helvetica-Bold').fontSize(18).fillColor(PRIMARY)
    .text('TechPath', pageW / 2 + 30, brandY, { continued: true })
    .fillColor(ACCENT).text('Pro');
  doc.font('Helvetica').fontSize(11).fillColor(MUTED)
    .text('De zéro à mission-ready', pageW / 2 + 30, brandY + 22, { width: 120, align: 'left' });

  // ─── Certificate title ───
  doc.font('Helvetica-Bold').fontSize(36).fillColor(PRIMARY)
    .text('CERTIFICAT', margin, 170, { width: pageW - margin * 2, align: 'center' });

  doc.font('Helvetica').fontSize(14).fillColor(MUTED)
    .text("D'ACCOMPLISSEMENT", margin, 210, { width: pageW - margin * 2, align: 'center' });

  // ─── Decorative line under heading ───
  const lineY = 235;
  const lineCenter = pageW / 2;
  doc.moveTo(lineCenter - 150, lineY).lineTo(lineCenter + 150, lineY)
    .strokeColor(ACCENT).lineWidth(2).stroke();
  doc.circle(lineCenter, lineY, 4).fill(ACCENT);

  // ─── "Ce certificat est décerné à" ───
  doc.font('Helvetica').fontSize(14).fillColor(MUTED)
    .text('Ce certificat est décerné à', margin, 260, { width: pageW - margin * 2, align: 'center' });

  // ─── User name ───
  doc.font('Helvetica-Bold').fontSize(40).fillColor(PRIMARY)
    .text(data.userName, margin, 285, { width: pageW - margin * 2, align: 'center' });

  // ─── Decorative line under name ───
  const nameLineY = 335;
  doc.moveTo(pageW / 2 - 250, nameLineY).lineTo(pageW / 2 + 250, nameLineY)
    .strokeColor(ACCENT).lineWidth(1).strokeOpacity(0.3).stroke();
  doc.strokeOpacity(1);

  // ─── "Pour avoir accompli avec succès" ───
  doc.font('Helvetica').fontSize(14).fillColor(MUTED)
    .text('Pour avoir accompli avec succès le parcours', margin, 355, { width: pageW - margin * 2, align: 'center' });

  // ─── Course title ───
  doc.font('Helvetica-Bold').fontSize(28).fillColor(ACCENT)
    .text(data.title, margin, 380, { width: pageW - margin * 2, align: 'center' });

  // ─── Level badge ───
  const badgeW = 220;
  const badgeH = 36;
  const badgeX = pageW / 2 - badgeW / 2;
  const badgeY = 420;
  drawRoundedRect(doc, badgeX, badgeY, badgeW, badgeH, 18);
  doc.fillColor(PRIMARY).fill();
  doc.font('Helvetica-Bold').fontSize(14).fillColor('white')
    .text(`Niveau ${data.level} — ${data.levelLabel}`, badgeX, badgeY + 10, { width: badgeW, align: 'center' });

  // ─── Level progress dots ───
  const dotsY = 478;
  const dotsStartX = pageW / 2 - (5 * 40) / 2;
  for (let i = 0; i <= 5; i++) {
    const cx = dotsStartX + i * 40;
    const filled = i <= data.level;
    const color = filled ? levelDotColors[Math.min(i, levelDotColors.length - 1)] : DOT_EMPTY;

    doc.circle(cx, dotsY, 12).fill(color);
    doc.font('Helvetica-Bold').fontSize(10).fillColor(filled ? 'white' : '#9CA3AF')
      .text(`N${i}`, cx - 12, dotsY - 5, { width: 24, align: 'center' });
  }

  // ─── Date and cert number ───
  const date = new Date(data.issuedAt).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  doc.font('Helvetica').fontSize(12).fillColor(MUTED)
    .text(`Délivré le ${date}`, margin, 515, { width: (pageW - margin * 2) / 2, align: 'center' });
  doc.font('Helvetica').fontSize(12).fillColor(MUTED)
    .text(`N° ${data.certNumber}`, pageW / 2, 515, { width: (pageW - margin * 2) / 2, align: 'center' });

  // ─── Signature lines ───
  const sigY = 545;
  // Left signature
  const leftSigCenter = pageW / 4 + 10;
  doc.moveTo(leftSigCenter - 70, sigY).lineTo(leftSigCenter + 70, sigY)
    .strokeColor(BORDER).lineWidth(1).stroke();
  doc.font('Helvetica').fontSize(10).fillColor(LIGHT)
    .text('Directeur Pédagogique', leftSigCenter - 70, sigY + 5, { width: 140, align: 'center' });

  // Right signature
  const rightSigCenter = (3 * pageW) / 4 - 10;
  doc.moveTo(rightSigCenter - 70, sigY).lineTo(rightSigCenter + 70, sigY)
    .strokeColor(BORDER).lineWidth(1).stroke();
  doc.font('Helvetica').fontSize(10).fillColor(LIGHT)
    .text('TechPath Pro', rightSigCenter - 70, sigY + 5, { width: 140, align: 'center' });

  // ─── Seal / Brand mark (circular) ───
  const sealX = pageW / 2;
  const sealY = sigY;
  doc.circle(sealX, sealY, 28).strokeColor(ACCENT).lineWidth(2).strokeOpacity(0.4).stroke();
  doc.strokeOpacity(1);
  doc.circle(sealX, sealY, 22).strokeColor(PRIMARY).lineWidth(1).strokeOpacity(0.3).stroke();
  doc.strokeOpacity(1);
  doc.font('Helvetica-Bold').fontSize(8).fillColor(ACCENT)
    .text('TECHPATH', sealX - 22, sealY - 8, { width: 44, align: 'center' });
  doc.font('Helvetica-Bold').fontSize(8).fillColor(PRIMARY)
    .text('PRO', sealX - 22, sealY + 2, { width: 44, align: 'center' });

  // ─── Bottom accent bar ───
  drawRoundedRect(doc, 32, pageH - 40, pageW - 64, 8, 6);
  doc.fillColor(ACCENT).fill();
  doc.rect(32, pageH - 40, pageW - 64, 4).fill(ACCENT);

  // ─── Verification URL ───
  doc.font('Helvetica').fontSize(9).fillColor(LIGHT)
    .text(`Vérifiez l'authenticité : techpath.pro/verify/${data.certNumber}`, margin, pageH - 48, { width: pageW - margin * 2, align: 'center' });

  // ─── Finish ───
  doc.end();

  return pdfPromise;
}

/**
 * Draw a rounded rectangle path (does not fill or stroke — call .fill() or .stroke() after)
 */
function drawRoundedRect(doc: InstanceType<typeof PDFDocument>, x: number, y: number, w: number, h: number, r: number) {
  doc.moveTo(x + r, y)
    .lineTo(x + w - r, y)
    .quadraticCurveTo(x + w, y, x + w, y + r)
    .lineTo(x + w, y + h - r)
    .quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    .lineTo(x + r, y + h)
    .quadraticCurveTo(x, y + h, x, y + h - r)
    .lineTo(x, y + r)
    .quadraticCurveTo(x, y, x + r, y);
}
