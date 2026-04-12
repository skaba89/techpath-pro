#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""TechPath Pro - Audit Complet de Bout en Bout - PDF Report Generator"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch, cm, mm
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY, TA_RIGHT
from reportlab.lib import colors
from reportlab.platypus import (
    Paragraph, Spacer, Table, TableStyle, PageBreak,
    KeepTogether, HRFlowable, CondPageBreak
)
from reportlab.platypus.tableofcontents import TableOfContents
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily
from reportlab.platypus import SimpleDocTemplate
import hashlib

# ── Palette ──
ACCENT       = colors.HexColor('#cf2f4a')
TEXT_PRIMARY  = colors.HexColor('#1c1e1f')
TEXT_MUTED    = colors.HexColor('#6e7379')
BG_SURFACE   = colors.HexColor('#dde1e6')
BG_PAGE      = colors.HexColor('#edeff1')
SEVERITY_CRITICAL = colors.HexColor('#dc2626')
SEVERITY_HIGH     = colors.HexColor('#ea580c')
SEVERITY_MEDIUM   = colors.HexColor('#d97706')
SEVERITY_LOW      = colors.HexColor('#0284c7')
SEVERITY_INFO     = colors.HexColor('#6b7280')
TABLE_HEADER_COLOR = ACCENT
TABLE_HEADER_TEXT  = colors.white
TABLE_ROW_EVEN     = colors.white
TABLE_ROW_ODD      = BG_SURFACE

# ── Fonts ──
pdfmetrics.registerFont(TTFont('Microsoft YaHei', '/usr/share/fonts/truetype/chinese/msyh.ttf'))
pdfmetrics.registerFont(TTFont('SimHei', '/usr/share/fonts/truetype/chinese/SimHei.ttf'))
pdfmetrics.registerFont(TTFont('Times New Roman', '/usr/share/fonts/truetype/english/Times-New-Roman.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuSans', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
registerFontFamily('SimHei', normal='SimHei', bold='SimHei')
registerFontFamily('Microsoft YaHei', normal='Microsoft YaHei', bold='Microsoft YaHei')
registerFontFamily('Times New Roman', normal='Times New Roman', bold='Times New Roman')

# ── Page Setup ──
PAGE_W, PAGE_H = A4
LEFT_MARGIN = 1.8 * cm
RIGHT_MARGIN = 1.8 * cm
TOP_MARGIN = 2.0 * cm
BOTTOM_MARGIN = 2.0 * cm
CONTENT_W = PAGE_W - LEFT_MARGIN - RIGHT_MARGIN

# ── Styles ──
FONT_CN = 'SimHei'
FONT_EN = 'Times New Roman'

styles = getSampleStyleSheet()

title_style = ParagraphStyle(
    'AuditTitle', fontName=FONT_CN, fontSize=26, leading=36,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT, spaceBefore=6, spaceAfter=4
)
h1_style = ParagraphStyle(
    'AuditH1', fontName=FONT_CN, fontSize=18, leading=26,
    textColor=ACCENT, alignment=TA_LEFT, spaceBefore=18, spaceAfter=10
)
h2_style = ParagraphStyle(
    'AuditH2', fontName=FONT_CN, fontSize=14, leading=20,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT, spaceBefore=12, spaceAfter=6
)
h3_style = ParagraphStyle(
    'AuditH3', fontName=FONT_CN, fontSize=12, leading=17,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT, spaceBefore=8, spaceAfter=4
)
body_style = ParagraphStyle(
    'AuditBody', fontName=FONT_CN, fontSize=10.5, leading=18,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT, wordWrap='CJK',
    spaceBefore=2, spaceAfter=6
)
body_en_style = ParagraphStyle(
    'AuditBodyEN', fontName=FONT_EN, fontSize=10.5, leading=18,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT,
    spaceBefore=2, spaceAfter=6
)
muted_style = ParagraphStyle(
    'AuditMuted', fontName=FONT_CN, fontSize=9, leading=14,
    textColor=TEXT_MUTED, alignment=TA_LEFT, wordWrap='CJK',
    spaceBefore=2, spaceAfter=4
)
caption_style = ParagraphStyle(
    'AuditCaption', fontName=FONT_CN, fontSize=9, leading=14,
    textColor=TEXT_MUTED, alignment=TA_CENTER, spaceBefore=3, spaceAfter=6
)
toc_h1_style = ParagraphStyle(
    'TOCH1', fontName=FONT_CN, fontSize=13, leftIndent=20, leading=22,
    textColor=TEXT_PRIMARY
)
toc_h2_style = ParagraphStyle(
    'TOCH2', fontName=FONT_CN, fontSize=11, leftIndent=40, leading=18,
    textColor=TEXT_MUTED
)

header_cell_style = ParagraphStyle(
    'HeaderCell', fontName=FONT_CN, fontSize=10, leading=14,
    textColor=TABLE_HEADER_TEXT, alignment=TA_CENTER
)
cell_style = ParagraphStyle(
    'Cell', fontName=FONT_CN, fontSize=9.5, leading=14,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT, wordWrap='CJK'
)
cell_center_style = ParagraphStyle(
    'CellCenter', fontName=FONT_CN, fontSize=9.5, leading=14,
    textColor=TEXT_PRIMARY, alignment=TA_CENTER, wordWrap='CJK'
)

# ── Helpers ──
class TocDocTemplate(SimpleDocTemplate):
    def afterFlowable(self, flowable):
        if hasattr(flowable, 'bookmark_name'):
            level = getattr(flowable, 'bookmark_level', 0)
            text = getattr(flowable, 'bookmark_text', '')
            key = getattr(flowable, 'bookmark_key', '')
            self.notify('TOCEntry', (level, text, self.page, key))

def add_heading(text, style, level=0):
    key = 'h_%s' % hashlib.md5(text.encode()).hexdigest()[:8]
    p = Paragraph('<a name="%s"/>%s' % (key, text), style)
    p.bookmark_name = text
    p.bookmark_level = level
    p.bookmark_text = text
    p.bookmark_key = key
    return p

def make_table(headers, rows, col_ratios=None):
    """Create a styled table with header and rows."""
    available = CONTENT_W
    if col_ratios:
        col_widths = [r * available for r in col_ratios]
    else:
        col_widths = None
    
    data = [[Paragraph('<b>%s</b>' % h, header_cell_style) for h in headers]]
    for row in rows:
        data.append([Paragraph(str(c), cell_style) if not isinstance(c, Paragraph) else c for c in row])
    
    t = Table(data, colWidths=col_widths, hAlign='CENTER')
    style_cmds = [
        ('BACKGROUND', (0, 0), (-1, 0), TABLE_HEADER_COLOR),
        ('TEXTCOLOR', (0, 0), (-1, 0), TABLE_HEADER_TEXT),
        ('GRID', (0, 0), (-1, -1), 0.5, TEXT_MUTED),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
    ]
    for i in range(1, len(data)):
        bg = TABLE_ROW_EVEN if i % 2 == 1 else TABLE_ROW_ODD
        style_cmds.append(('BACKGROUND', (0, i), (-1, i), bg))
    t.setStyle(TableStyle(style_cmds))
    return t

def severity_badge(level):
    color_map = {
        'Critique': SEVERITY_CRITICAL,
        'Elevee': SEVERITY_HIGH,
        'Moyenne': SEVERITY_MEDIUM,
        'Faible': SEVERITY_LOW,
        'Info': SEVERITY_INFO,
    }
    c = color_map.get(level, SEVERITY_INFO)
    style = ParagraphStyle('SevBadge', fontName=FONT_CN, fontSize=9, leading=13,
                           textColor=colors.white, alignment=TA_CENTER)
    return Paragraph('<b>%s</b>' % level, style)

def p(text):
    return Paragraph(text, body_style)

def p_en(text):
    return Paragraph(text, body_en_style)

# ── Build Document ──
output_path = '/home/z/my-project/download/TechPath_Pro_Audit_Complet.pdf'

doc = TocDocTemplate(
    output_path,
    pagesize=A4,
    leftMargin=LEFT_MARGIN,
    rightMargin=RIGHT_MARGIN,
    topMargin=TOP_MARGIN,
    bottomMargin=BOTTOM_MARGIN,
    title='TechPath Pro - Audit Complet de Bout en Bout',
    author='Z.ai',
    creator='Z.ai',
    subject='Audit complet du projet TechPath Pro - Plateforme SaaS de Formation Technique',
)

story = []

# ── TOC ──
toc = TableOfContents()
toc.levelStyles = [toc_h1_style, toc_h2_style]

story.append(Paragraph('<b>Audit Complet de Bout en Bout</b>', title_style))
story.append(Paragraph('TechPath Pro - Plateforme SaaS de Formation Technique', ParagraphStyle(
    'SubTitle', fontName=FONT_CN, fontSize=13, leading=20, textColor=TEXT_MUTED, spaceAfter=4
)))
story.append(Paragraph('12 avril 2026 | Version 1.0', ParagraphStyle(
    'DateLine', fontName=FONT_EN, fontSize=10, leading=14, textColor=TEXT_MUTED, spaceAfter=12
)))
story.append(HRFlowable(width="100%", thickness=1.5, color=ACCENT, spaceAfter=12))
story.append(Spacer(1, 8))
story.append(Paragraph('<b>Table des matieres</b>', ParagraphStyle(
    'TOCTitle', fontName=FONT_CN, fontSize=16, leading=24, textColor=TEXT_PRIMARY, spaceAfter=8
)))
story.append(toc)
story.append(PageBreak())

# ═══════════════════════════════════════════════════════════════
# SECTION 1 - RESUME EXECUTIF
# ═══════════════════════════════════════════════════════════════
story.append(add_heading('<b>1. Resume Executif</b>', h1_style, level=0))

story.append(p(
    'TechPath Pro est une plateforme SaaS de formation technique positionnee sur le creneau '
    '"De zero a mission-ready". Le projet est construit sur un stack moderne comprenant '
    'Next.js 16, React 19, TypeScript, Tailwind CSS 4, Prisma ORM avec SQLite, et shadcn/ui. '
    'L\'application comporte 15 parcours de formation couvrant 5 categories (Data, Cloud, DevOps, BI, Langages), '
    'un systeme de progression a 6 niveaux, une gamification (XP, streaks, badges), un assistant IA, '
    'et un systeme de generation de documents par intelligence artificielle.'
))
story.append(p(
    'Cet audit complet de bout en bout a revele un projet fonctionnel du point de vue du deploiement '
    '(le build passe sans erreur, le serveur de dev repond sur toutes les routes), mais presentant '
    'des lacunes majeures en matiere de securite, d\'architecture, de qualite de code, et de couverture '
    'de tests. Le rapport qui suit detaille chaque dimension auditee avec des recommandations priorisees.'
))

# Score global
score_data = [
    ['Dimension', 'Note', 'Statut'],
    ['Securite', '2/10', 'Critique'],
    ['Architecture', '4/10', 'Insuffisant'],
    ['Qualite du code', '5/10', 'Moyen'],
    ['Base de donnees', '6/10', 'Acceptable'],
    ['UI/UX & Accessibilite', '5/10', 'Moyen'],
    ['Performance & SEO', '5/10', 'Moyen'],
    ['Tests & CI/CD', '1/10', 'Critique'],
    ['Fonctionnalites metier', '5/10', 'Moyen'],
    ['Configuration & DevOps', '5/10', 'Moyen'],
]
score_rows = []
for row in score_data[1:]:
    statut = row[2]
    c = SEVERITY_CRITICAL if statut == 'Critique' else SEVERITY_HIGH if statut == 'Insuffisant' else SEVERITY_MEDIUM if statut == 'Moyen' else SEVERITY_LOW if statut == 'Acceptable' else SEVERITY_INFO
    score_rows.append([
        Paragraph(row[0], cell_style),
        Paragraph('<b>%s</b>' % row[1], cell_center_style),
        Paragraph('<font color="#%s"><b>%s</b></font>' % (c.hexval()[2:], statut), cell_center_style),
    ])
story.append(Spacer(1, 8))
story.append(make_table(score_data[0], score_rows, [0.50, 0.20, 0.30]))
story.append(Paragraph('Tableau 1 : Synthese des scores par dimension', caption_style))

# ═══════════════════════════════════════════════════════════════
# SECTION 2 - STRUCTURE DU PROJET
# ═══════════════════════════════════════════════════════════════
story.append(Spacer(1, 12))
story.append(add_heading('<b>2. Structure du Projet</b>', h1_style, level=0))

story.append(add_heading('<b>2.1 Organisation des fichiers</b>', h2_style, level=1))
story.append(p(
    'Le projet contient 90 fichiers source principaux dans le repertoire src/, repartis en 15 pages, '
    '19 routes API, 48 composants shadcn/ui, 3 fichiers lib et 3 hooks. La taille totale du projet '
    '(hors node_modules) est de 21 Mo, avec une base de donnees SQLite de 160 Ko. Le code source est '
    'correctement organise selon les conventions Next.js App Router, avec une separation claire entre '
    'les pages, les routes API, les composants UI et les utilitaires.'
))

struct_rows = [
    ['Pages (App Router)', '15', '15 routes dont 1 cassee (learn/oduleId])'],
    ['Routes API', '19', 'Couverture fonctionnelle correcte'],
    ['Composants shadcn/ui', '48', 'Primitifs uniquement, 0 composant custom'],
    ['Hooks', '3', 'use-auth, use-mobile, use-toast'],
    ['Lib', '3', 'utils, db, data'],
    ['Middleware', '0', 'Aucun middleware de protection'],
    ['Tests', '0', 'Aucun fichier de test'],
    ['Assets publics', '7', 'SVG generiques Next.js, pas de logo custom'],
]
story.append(make_table(
    ['Categorie', 'Nombre', 'Observations'],
    struct_rows,
    [0.30, 0.15, 0.55]
))
story.append(Paragraph('Tableau 2 : Inventaire des fichiers du projet', caption_style))

story.append(add_heading('<b>2.2 Problemes structurels</b>', h2_style, level=1))
issues_struct = [
    ['Route cassee', 'Critique', 'src/app/learn/oduleId]/page.tsx - Le crochet ouvrant [ manque. '
     'Le dossier devrait s\'appeler [moduleId]. Cette route est totalement inaccessible.'],
    ['Zero composant custom', 'Elevee', 'Les 48 composants sont des primitifs shadcn/ui. Toute la logique UI '
     'est inlined dans les pages (dashboard = 580 lignes, landing = 355 lignes). Aucune reutilisabilite.'],
    ['Pas de middleware', 'Critique', 'Aucun middleware.ts n\'existe. La protection des routes est faite '
     'cote client uniquement via localStorage, facilement contournable.'],
    ['Pas de tests', 'Critique', '0 fichier de test, 0 runner, 0 couverture. Aucune verification automatisee '
     'de la correction du code.'],
    ['Donnees statiques dupliquees', 'Elevee', 'Les donnees des parcours (paths, levelLabels, typeLabels) '
     'sont dupliquees entre src/lib/data.ts et le script de seed. levelLabels est duplique 8 fois '
     'a travers les pages avec une incoherence (\"Expert\" vs \"Expert / Mission-ready\").'],
]
story.append(make_table(
    ['Probleme', 'Severite', 'Details'],
    [[Paragraph(r[0], cell_style), severity_badge(r[1]),
      Paragraph(r[2], cell_style)] for r in issues_struct],
    [0.18, 0.12, 0.70]
))
story.append(Paragraph('Tableau 3 : Problemes structurels identifies', caption_style))

# ═══════════════════════════════════════════════════════════════
# SECTION 3 - BASE DE DONNEES
# ═══════════════════════════════════════════════════════════════
story.append(Spacer(1, 12))
story.append(add_heading('<b>3. Base de Donnees (Prisma / SQLite)</b>', h1_style, level=0))

story.append(add_heading('<b>3.1 Schema Prisma</b>', h2_style, level=1))
story.append(p(
    'Le schema Prisma contient 9 modeles : User, Path, Module, UserProgress, Document, Certificate, '
    'Notification, Badge, et QuizAttempt. Le schema est fonctionnel mais presente plusieurs limitations. '
    'Premierement, plusieurs champs utilisent le type String pour des donnees qui devraient etre des enums : '
    'User.role, User.plan, Module.type, UserProgress.status, Document.type, Document.status, Notification.type. '
    'Cela permet l\'insertion de valeurs invalides en base. Deuxiemement, il n\'y a pas d\'index explicites '
    'au-dela des cles primaires et uniques, ce qui signifie que les requetes de recherche (par category, '
    'par status, par plan) ne beneficient d\'aucune optimisation. Troisiemement, le modele User stocke '
    'passwordHash en clair dans le schema, sans mecanisme de rotation des mots de passe ni de champ '
    'pour les tokens de reinitialisation.'
))

db_issues = [
    ['Champs String au lieu d\'enums', 'Elevee', 'role, plan, type, status sont des String sans contrainte. '
     'Des valeurs invalides comme plan="superadmin" peuvent etre inserees.'],
    ['Pas d\'index de recherche', 'Moyenne', 'Aucun index sur Path.category, UserProgress.status, '
     'Document.type, etc. Les requetes de filtrage seront sequentielles.'],
    ['Pas de modele Organisation', 'Moyenne', 'Le cahier des charges mentionne 15+ modeles dont Organization, '
     'Subscription, Payment, Review. Seuls 9 modeles sont implementes.'],
    ['Pas de soft delete', 'Faible', 'Les suppressions sont definitives (onDelete: Cascade). '
     'Pas de mecanisme d\'archivage ou de restauration.'],
    ['pathId non obligatoire sur Document/Certificate', 'Faible', 'Un document ou certificat peut exister '
     'sans etre lie a un parcours, ce qui peut etre intentionnel mais merite clarification.'],
    ['QuizAttempt.answers en String', 'Moyenne', 'Les reponses sont stockees en JSON stringifie sans '
     'validation de schema. Le parsing cote serveur est fragile.'],
]
story.append(make_table(
    ['Probleme', 'Severite', 'Details'],
    [[Paragraph(r[0], cell_style), severity_badge(r[1]),
      Paragraph(r[2], cell_style)] for r in db_issues],
    [0.22, 0.12, 0.66]
))
story.append(Paragraph('Tableau 4 : Problemes de la base de donnees', caption_style))

story.append(add_heading('<b>3.2 Script de seed</b>', h2_style, level=1))
story.append(p(
    'Le script de seed (prisma/seed.ts) est complet et fonctionnel. Il cree 2 utilisateurs de demo '
    '(admin et apprenant), 9 utilisateurs pour le classement, 15 parcours avec leurs modules, '
    'des progres, des documents, des certificats, des notifications et des badges. Le script nettoie '
    'correctement les donnees existantes avant l\'insertion. Cependant, les mots de passe sont faibles '
    '(admin123, demo123, password123) et hardcodes dans le script. Les identifiants de demo sont '
    'affiches en clair sur la page de login, ce qui est acceptable pour une demo mais pas pour la production. '
    'De plus, les donnees de progres pour l\'utilisateur demo utilisent Math.random() pour les scores, '
    'ce qui rend les resultats non reproductibles d\'un seed a l\'autre.'
))

# ═══════════════════════════════════════════════════════════════
# SECTION 4 - SECURITE
# ═══════════════════════════════════════════════════════════════
story.append(Spacer(1, 12))
story.append(add_heading('<b>4. Securite</b>', h1_style, level=0))

story.append(add_heading('<b>4.1 Authentification</b>', h2_style, level=1))
story.append(p(
    'Le systeme d\'authentification est le point le plus critique de l\'application. L\'authentification '
    'repose entierement sur le stockage de l\'objet utilisateur dans localStorage cote client. '
    'Aucun JWT, aucun cookie de session, aucun token CSRF n\'est utilise. Le flux est le suivant : '
    'l\'utilisateur se connecte via POST /api/auth/login, le serveur retourne l\'objet utilisateur '
    '(incluant l\'ID), le client le stocke dans localStorage, puis chaque requete subsequente envoie '
    'l\'ID utilisateur via le header x-user-id. N\'importe quel attaquant peut usurper l\'identite '
    'de n\'importe quel utilisateur simplement en modifiant la valeur de ce header. La route '
    '/api/admin/stats n\'a meme pas cette verification minimale : elle est totalement ouverte sans '
    'aucune authentification, exposant les revenus estimes, les emails utilisateurs et les statistiques '
    'de la plateforme a quiconque en fait la requete.'
))

story.append(add_heading('<b>4.2 Inventaire des vulnerabilites</b>', h2_style, level=1))
sec_issues = [
    ['Authentification spoofable', 'Critique', 'Le header x-user-id est controle par le client. '
     'N\'importe qui peut se faire passer pour n\'importe quel utilisateur.'],
    ['Route admin sans auth', 'Critique', 'GET /api/admin/stats n\'a aucune authentification. '
     'Donnees sensibles (revenus, emails) exposees publiquement.'],
    ['Quiz cote client', 'Critique', 'Les bonnes reponses sont envoyees par le client. '
     'Un utilisateur malveillant peut soumettre toutes les reponses comme correctes.'],
    ['Plan escalation', 'Elevee', 'POST /api/auth/register accepte le champ plan du client. '
     'Un utilisateur peut s\'inscrire avec plan="enterprise" et obtenir l\'acces premium.'],
    ['XP farming', 'Elevee', 'POST /api/progress n\'empeche pas la resoumission d\'un module '
     'deja complete. Le XP est incremente a chaque soumission.'],
    ['IDOR notifications', 'Elevee', 'PUT /api/notifications ne verifie pas l\'appartenance '
     'de la notification a l\'utilisateur. N\'importe qui peut modifier n\'importe quelle notification.'],
    ['Prompt injection', 'Elevee', 'POST /api/assistant accepte un historique controle par le client. '
     'Injection de prompt possible via le champ history.'],
    ['Pas de rate limiting', 'Elevee', 'Aucune limitation de debit sur les endpoints d\'authentification '
     'et les endpoints IA couteux (generate, assistant).'],
    ['Pas de CSRF', 'Moyenne', 'Aucune protection CSRF sur les mutations POST/PUT/DELETE.'],
    ['Pas de validation Zod', 'Elevee', 'Aucune route API n\'utilise de validation de schema. '
     'Tous les controles sont manuels et partiels.'],
    ['JSON.parse non protege', 'Moyenne', 'Dans /api/quiz, JSON.parse(answers) sans try/catch '
     'provoquera un crash 500 sur un body mal forme.'],
    ['Pas de politique de mot de passe', 'Moyenne', 'Aucune longueur minimale, aucune exigence de complexite. '
     'Le mot de passe "1" est accepte.'],
]
story.append(make_table(
    ['Vulnerabilite', 'Severite', 'Details'],
    [[Paragraph(r[0], cell_style), severity_badge(r[1]),
      Paragraph(r[2], cell_style)] for r in sec_issues],
    [0.20, 0.12, 0.68]
))
story.append(Paragraph('Tableau 5 : Inventaire des vulnerabilites de securite', caption_style))

story.append(add_heading('<b>4.3 Recommandations de securite (priorisees)</b>', h2_style, level=1))
sec_recs = [
    ['P0', 'Implementer JWT ou session cookies', 'Generer un httpOnly cookie signe a la connexion. '
     'Verifier le token dans un middleware.ts.'],
    ['P0', 'Proteger /api/admin/stats', 'Ajouter authentification + verification du role admin.'],
    ['P0', 'Correction cote serveur des quiz', 'Stocker les reponses correctes en base, '
     'valider cote serveur uniquement.'],
    ['P1', 'Empecher le XP farming', 'Verifier si le module est deja complete avant d\'incredmenter le XP.'],
    ['P1', 'Ignorer le champ plan a l\'inscription', 'Forcer plan="starter" par defaut cote serveur.'],
    ['P1', 'Ajouter du rate limiting', 'Sur /auth/login, /modules/generate, /documents/generate, /assistant.'],
    ['P2', 'Ajouter des schemas Zod', 'Pour toutes les entrees API : body, query params, path params.'],
    ['P2', 'Corriger IDOR notifications', 'Ajouter where: { id, userId } dans l\'update.'],
]
story.append(make_table(
    ['Priorite', 'Recommandation', 'Implementation'],
    [[Paragraph('<b>%s</b>' % r[0], cell_center_style), Paragraph(r[1], cell_style),
      Paragraph(r[2], cell_style)] for r in sec_recs],
    [0.08, 0.35, 0.57]
))
story.append(Paragraph('Tableau 6 : Recommandations de securite priorisees', caption_style))

# ═══════════════════════════════════════════════════════════════
# SECTION 5 - ROUTES API
# ═══════════════════════════════════════════════════════════════
story.append(Spacer(1, 12))
story.append(add_heading('<b>5. Routes API</b>', h1_style, level=0))

story.append(add_heading('<b>5.1 Inventaire et evaluation</b>', h2_style, level=1))
story.append(p(
    'L\'application expose 19 routes API couvrant l\'authentification, les parcours, les modules, '
    'les documents, le progres, les quiz, les certificats, les notifications, l\'assistant IA, '
    'le profil, le classement et l\'administration. L\'evaluation de chaque route revele des problemes '
    'systemiques : l\'authentification par header est universellement spoofable, la validation des '
    'entrees est manuelle et incomplete, et les erreurs sont generalement gerees mais de maniere '
    'incoherente. Le tableau suivant resume l\'etat de chaque route.'
))

api_rows = [
    ['GET /api', 'Aucune', 'Aucune', 'OK'],
    ['POST /api/auth/login', 'Manuelle', 'N/A', 'Pas de session, brute-force'],
    ['POST /api/auth/register', 'Manuelle', 'Aucune', 'Plan escalation'],
    ['GET /api/paths', 'Aucune', 'Aucune', 'OK (public)'],
    ['GET /api/paths/[slug]', 'Aucune', 'Aucune', 'Contenu public'],
    ['GET /api/modules/[id]', 'Aucune', 'Header', 'Pas de gating par plan'],
    ['POST /api/modules/generate', 'Manuelle', 'Header', 'Pas de rate limit, code duplique'],
    ['GET/POST /api/documents', 'Manuelle', 'Header', 'Pas de validation enum'],
    ['GET/PUT/DELETE /api/documents/[id]', 'Aucune', 'Header', 'Meilleur : ownership check'],
    ['POST /api/documents/generate', 'Manuelle', 'Header', 'Pas de rate limit, pas de path ownership'],
    ['GET/POST /api/progress', 'Manuelle', 'Header', 'XP farming, N+1 queries'],
    ['POST /api/quiz', 'Manuelle (crash)', 'Header', 'Reponses client, XP farming'],
    ['GET /api/certificates', 'Aucune', 'Header', 'Pas de verification publique'],
    ['GET/PUT/POST /api/notifications', 'Manuelle', 'Header', 'IDOR sur PUT'],
    ['POST /api/assistant', 'Manuelle', 'Header', 'Prompt injection, pas de rate limit'],
    ['GET/PUT /api/profile', 'Manuelle', 'Header', 'Pas de changement email/mdp'],
    ['GET /api/leaderboard', 'Manuelle', 'Aucune', 'Filtrage en JS, PII publique'],
    ['GET /api/admin/stats', 'Aucune', 'AUCUNE', 'Fuite de donnees!'],
    ['GET /api/admin/users', 'Manuelle', 'Header+role', 'Admin spoofable'],
]
story.append(make_table(
    ['Route', 'Validation', 'Auth', 'Problemes cles'],
    [[Paragraph(r[0], cell_style), Paragraph(r[1], cell_center_style),
      Paragraph(r[2], cell_center_style), Paragraph(r[3], cell_style)] for r in api_rows],
    [0.30, 0.15, 0.13, 0.42]
))
story.append(Paragraph('Tableau 7 : Evaluation des routes API', caption_style))

story.append(add_heading('<b>5.2 Problemes transversaux</b>', h2_style, level=1))
story.append(p(
    'Plusieurs problemes transversaux affectent l\'ensemble de la surface API. Le parsing des reponses '
    'IA est duplique entre /modules/generate et /documents/generate avec un regex fragile '
    '(/\\{[\\s\\S]*\\}/) qui peut matcher des limites incorrectes. La logique de calcul du XP est '
    'dupliquee entre /progress et /quiz. Plusieurs routes ont des requetes N+1 : /progress fait '
    'un findUnique + count par parcours dans une boucle, et /profile fait un count par parcours '
    'egalement dans une boucle. Le logging Prisma est configure en mode "query" en production, '
    'ce qui degrade les performances et expose les requetes dans les logs. Enfin, request.json() '
    'n\'est pas entoure de try/catch dans plusieurs routes, ce qui provoquera des erreurs 500 non '
    'gerees sur des bodies mal formes.'
))

# ═══════════════════════════════════════════════════════════════
# SECTION 6 - PAGES & COMPOSANTS
# ═══════════════════════════════════════════════════════════════
story.append(Spacer(1, 12))
story.append(add_heading('<b>6. Pages et Composants</b>', h1_style, level=0))

story.append(add_heading('<b>6.1 Evaluation des pages</b>', h2_style, level=1))
story.append(p(
    'L\'application comporte 15 pages. Toutes sont des composants client (\'use client\') y compris '
    'celles qui n\'ont pas besoin d\'interactivite (certificates, leaderboard, subscription). '
    'Le dashboard est la page la plus complexe avec 580 lignes de code et integre un sidebar, '
    'un systeme de notifications, un systeme d\'onglets, et 4 appels API paralleles. La page d\'accueil '
    '(landing) contient toute la navbar, le hero, les features, les parcours, les pricing, '
    'les temoignages et le footer en 355 lignes sans aucun composant externalise.'
))

pages_rows = [
    ['/ (Landing)', '355', 'Bonne', 'Navbar/Footer inlines, pas de composant partage'],
    ['/dashboard', '580', 'Bonne', '4 appels API, sidebar, notifs, onglets - trop monolithique'],
    ['/login', '100', 'Bonne', 'Demo credentials en clair, pas de remember me'],
    ['/register', '120', 'Bonne', 'Envoi du password en localStorage, prix hardcodes'],
    ['/paths', '89', 'Bonne', 'Donnees statiques, pas d\'appel API'],
    ['/paths/[slug]', '150', 'Moyenne', 'getModulesForPath utilise Math.random(), CTA sans action'],
    ['/documents', '200', 'Moyenne', 'alert() pour les erreurs, labels dupliques'],
    ['/documents/[id]', '250', 'Insuffisante', 'Edition JSON brute, alert() x4, pas de validation'],
    ['/certificates', '100', 'Bonne', 'Pas d\'export, pas de partage'],
    ['/assistant', '180', 'Bonne', 'Historique non persiste, pas de troncature'],
    ['/leaderboard', '120', 'Moyenne', 'levelLabels incoherent, double useEffect, pas responsive mobile'],
    ['/profile', '200', 'Moyenne', 'alert() pour erreurs, XP threshold hardcode, N+1'],
    ['/subscription', '150', 'Insuffisante', 'Entierement fake, aucun appel API, aucun achat reel'],
    ['/admin', '250', 'Insuffisante', 'Graphique hardcoded, auth client-only, pas de debounce'],
    ['/learn/[moduleId]', '300', 'Insuffisante', 'Route cassee, quiz cotr client, alert() x3'],
]
story.append(make_table(
    ['Page', 'Lignes', 'Qualite', 'Problemes cles'],
    [[Paragraph(r[0], cell_style), Paragraph(r[1], cell_center_style),
      Paragraph(r[2], cell_center_style), Paragraph(r[3], cell_style)] for r in pages_rows],
    [0.18, 0.08, 0.12, 0.62]
))
story.append(Paragraph('Tableau 8 : Evaluation des pages', caption_style))

story.append(add_heading('<b>6.2 Problemes transversaux des pages</b>', h2_style, level=1))
pages_cross = [
    ['Auth copie-collee', 'Critique', 'localStorage.getItem(\'techpath_user\') + redirect est '
     'reproduit identiquement dans 12 pages. Devrait etre un hook/context partage.'],
    ['Ecran blanc au chargement', 'Elevee', 'if (!user) return null affiche un ecran vide pendant '
     'la verification auth. Pas de skeleton, pas de spinner.'],
    ['alert() pour les erreurs', 'Elevee', '9+ utilisations de alert() pour le feedback d\'erreur. '
     'Devrait utiliser le systeme de toast (sonner est installe).'],
    ['levelLabels duplique', 'Elevee', 'Duplicated 8+ fois avec une incoherence : '
     '\"Expert\" vs \"Expert / Mission-ready\" dans le leaderboard.'],
    ['Pas de composant partage', 'Elevee', 'Aucun composant applicatif (Navbar, Sidebar, ModuleCard, '
     'PathCard). Toute l\'UI est inlines dans les pages.'],
    ['Toutes les pages sont client', 'Moyenne', 'Meme les pages statiques (certificates, subscription, '
     'leaderboard) sont \'use client\'. Pertes de SSR/SEO.'],
]
story.append(make_table(
    ['Probleme', 'Severite', 'Impact'],
    [[Paragraph(r[0], cell_style), severity_badge(r[1]),
      Paragraph(r[2], cell_style)] for r in pages_cross],
    [0.22, 0.12, 0.66]
))
story.append(Paragraph('Tableau 9 : Problemes transversaux des pages', caption_style))

# ═══════════════════════════════════════════════════════════════
# SECTION 7 - DESIGN & ACCESSIBILITE
# ═══════════════════════════════════════════════════════════════
story.append(Spacer(1, 12))
story.append(add_heading('<b>7. Design, UI/UX et Accessibilite</b>', h1_style, level=0))

story.append(add_heading('<b>7.1 Design system</b>', h2_style, level=1))
story.append(p(
    'Le design system est defini dans globals.css via les variables CSS @theme inline. La palette '
    'utilise un bleu-gris fonce (#2C3E50) comme couleur primaire et un terracotta (#E07A5F) comme '
    'accent, ce qui correspond au cahier des charges. Cependant, les couleurs definies dans globals.css '
    '(#2C3E50, #E07A5F) different legerement de celles mentionnees dans le cahier des charges original '
    '(#2D3748, #C75B39). Le systeme est coherent dans l\'ensemble mais souffre de l\'absence de mode sombre '
    'fonctionnel (next-themes est installe mais pas configure). Le design est responsive et agreable '
    'visuellement, avec des composants bien espaces et une hierarchie visuelle claire.'
))

story.append(add_heading('<b>7.2 Accessibilite (WCAG)</b>', h2_style, level=1))
story.append(p(
    'L\'accessibilite est largement insuffisante. Les emojis sont utilises comme icones visuelles '
    'principales dans toute l\'application sans alternative textuelle (aria-label), ce qui les rend '
    'inaccessibles aux lecteurs d\'ecran. Les barres de progression n\'ont pas de role="progressbar" '
    'ni d\'attributs aria. Les onglets (niveaux, parametres) n\'ont pas de semantique tablist/tab. '
    'Les modales n\'ont pas de gestion du focus ni de piege de focus. Les messages d\'erreur dynamiques '
    'n\'ont pas de region aria-live pour l\'annonce par les lecteurs d\'ecran. Les formulaires utilisent '
    'des labels implicites par proximite mais pas de label for/id explicites dans plusieurs cas. '
    'Le chat de l\'assistant n\'a pas de role="log" ni d\'annonce des nouveaux messages.'
))

a11y_issues = [
    ['Emojis sans aria-label', 'Elevee', 'Tous les emojis utilises comme icones (40+ occurrences) '
     'sont muets pour les lecteurs d\'ecran.'],
    ['Pas de role tablist/tab', 'Moyenne', 'Les onglets de niveaux et parametres manquent '
     'de semantique ARIA.'],
    ['Barres de progression sans ARIA', 'Moyenne', 'Aucune barre n\'a role="progressbar" '
     'ni aria-valuenow.'],
    ['Modales sans focus trap', 'Elevee', 'Les dialogues de generation n\'ont pas de piege '
     'de focus ni d\'autoFocus.'],
    ['Pas de aria-live', 'Elevee', 'Messages d\'erreur, resultats de quiz, messages du chat '
     'non annonces dynamiquement.'],
    ['Contraste insuffisant', 'Faible', 'text-light (#6B7280) sur fond blanc a un ratio de '
     'contraste de 4.6:1, insuffisant pour WCAG AA (4.5:1 pour petit texte).'],
]
story.append(make_table(
    ['Probleme', 'Severite', 'Details'],
    [[Paragraph(r[0], cell_style), severity_badge(r[1]),
      Paragraph(r[2], cell_style)] for r in a11y_issues],
    [0.22, 0.12, 0.66]
))
story.append(Paragraph('Tableau 10 : Problemes d\'accessibilite', caption_style))

# ═══════════════════════════════════════════════════════════════
# SECTION 8 - PERFORMANCE & SEO
# ═══════════════════════════════════════════════════════════════
story.append(Spacer(1, 12))
story.append(add_heading('<b>8. Performance et SEO</b>', h1_style, level=0))

story.append(add_heading('<b>8.1 Performance</b>', h2_style, level=1))
story.append(p(
    'Les performances de l\'application souffrent de plusieurs problemes architecturaux. Toutes les '
    'pages sont des composants client (\'use client\'), ce qui signifie que le contenu est rendu '
    'entierement cote client et ne beneficie pas du Server-Side Rendering (SSR) de Next.js. '
    'Cela impacte negativement le Time to First Byte (TTFB), le Largest Contentful Paint (LCP), '
    'et l\'indexation par les moteurs de recherche. Les images sont des SVG statiques mais il n\'y a '
    'pas de composant Image de Next.js utilise, pas de lazy loading, et pas d\'optimisation automatique '
    'des images. Les 48 composants shadcn/ui sont tous importes meme s\'ils ne sont pas utilises, '
    'ce qui augmente inutilement la taille du bundle JavaScript. Le logging Prisma est configure '
    'en mode "query" en production, ce qui ajoute un overhead significatif a chaque requete base de donnees. '
    'Les requetes N+1 dans /progress et /profile degradent les performances a mesure que le nombre '
    'd\'utilisateurs et de parcours augmente.'
))

perf_issues = [
    ['Toutes les pages sont client', 'Elevee', 'Pas de SSR. Mauvais TTFB, LCP, et SEO.'],
    ['Pas de Image de Next.js', 'Moyenne', 'Pas d\'optimisation automatique des images, pas de lazy loading.'],
    ['Bundle gonfle par shadcn', 'Faible', '48 composants importes, beaucoup non utilises. Tree-shaking '
     'partiel avec les imports nommes.'],
    ['Prisma log: [\"query\"] en prod', 'Moyenne', 'Overhead significatif sur chaque requete DB.'],
    ['Requetes N+1', 'Elevee', '/progress et /profile font des requetes dans des boucles.'],
    ['Pas de mise en cache', 'Moyenne', 'Aucun cache cote serveur (pas de revalidation, pas de ISR).'],
]
story.append(make_table(
    ['Probleme', 'Severite', 'Impact'],
    [[Paragraph(r[0], cell_style), severity_badge(r[1]),
      Paragraph(r[2], cell_style)] for r in perf_issues],
    [0.22, 0.12, 0.66]
))
story.append(Paragraph('Tableau 11 : Problemes de performance', caption_style))

story.append(add_heading('<b>8.2 SEO</b>', h2_style, level=1))
story.append(p(
    'Le SEO est minimal. Le layout.tsx definit un title et une description globaux, mais aucune page '
    'ne definit ses propres metadonnees (title, description, Open Graph). Il n\'y a pas de sitemap.xml, '
    'pas de plan de site dynamique. Le fichier robots.txt existe mais contient la configuration par '
    'defaut de Next.js. Il n\'y a pas d\'image og:image pour le partage sur les reseaux sociaux. '
    'Les URLs sont propres grace a l\'App Router, mais les pages client-rendered ne seront pas '
    'correctement indexees par les moteurs de recherche. La landing page est la seule page qui pourrait '
    'beneficier d\'un bon referencement, mais elle est egalement client-rendered.'
))

# ═══════════════════════════════════════════════════════════════
# SECTION 9 - FONCTIONNALITES METIER
# ═══════════════════════════════════════════════════════════════
story.append(Spacer(1, 12))
story.append(add_heading('<b>9. Fonctionnalites Metier</b>', h1_style, level=0))

feat_rows = [
    ['Parcours de formation', 'Partiel', '15 parcours, 6 niveaux, modules detailles. Mais le contenu '
     'des modules est genere uniquement par IA ou statique. Pas de vrai contenu pedagogique.'],
    ['Progression & Gamification', 'Partiel', 'XP, streaks, niveaux, badges. Mais le XP est farmable, '
     'les streaks ne sont pas calcules automatiquement, et les badges sont hardcodes dans le seed.'],
    ['Documents IA', 'Partiel', 'Generation de documents par IA fonctionnelle. Mais le contenu est '
     'edite en JSON brut, pas d\'export PDF, pas de template visuel.'],
    ['Assistant IA', 'Fonctionnel', 'Chat fonctionnel avec historique. Mais pas de persistance, '
     'pas de troncature, prompt injection possible.'],
    ['Quiz', 'Casse', 'Systeme de quiz present mais completement compromise car les reponses '
     'correctes sont determinees par le client.'],
    ['Certificats', 'Partiel', 'Affichage des certificats. Mais pas de generation PDF, pas de '
     'verification publique, pas de partage.'],
    ['Pricing & Abonnement', 'Fake', 'Les 3 plans sont affiches mais aucun achat reel. Les boutons '
     'Upgrade ne font rien. L\'historique de facturation est hardcoded.'],
    ['Administration', 'Partiel', 'Dashboard admin avec stats et recherche utilisateurs. Mais le '
     'graphique de revenus est hardcoded, l\'auth est spoofable, pas de CRUD utilisateur.'],
    ['Notifications', 'Partiel', 'Affichage et marquage comme lu. Mais IDOR sur PUT, pas de push '
     'temps reel, pas de preferences granulaires.'],
    ['Classement', 'Partiel', 'Podium et liste complets. Mais filtrage en JS au lieu de SQL, '
     'PII publique, pas responsive mobile.'],
]
story.append(make_table(
    ['Fonctionnalite', 'Statut', 'Details'],
    [[Paragraph(r[0], cell_style), Paragraph(r[1], cell_center_style),
      Paragraph(r[2], cell_style)] for r in feat_rows],
    [0.18, 0.10, 0.72]
))
story.append(Paragraph('Tableau 12 : Evaluation des fonctionnalites metier', caption_style))

# ═══════════════════════════════════════════════════════════════
# SECTION 10 - CONFIGURATION
# ═══════════════════════════════════════════════════════════════
story.append(Spacer(1, 12))
story.append(add_heading('<b>10. Configuration et Environnement</b>', h1_style, level=0))

story.append(p(
    'La configuration du projet presente plusieurs lacunes. Le fichier .env contient une seule variable '
    '(DATABASE_URL) avec un chemin absolu hardcoded (/home/z/my-project/db/custom.db), ce qui '
    'empêche le deploiement dans un autre environnement. Il n\'y a pas de .env.local, .env.development '
    'ou .env.production. Aucune variable NEXT_PUBLIC_* n\'est definie pour les URLs API ou le nom '
    'de l\'application cote client. Le fichier next.config.ts est vide ({}), ce qui signifie qu\'aucune '
    'optimisation n\'est configuree : pas de redirects, pas de headers de securite, pas de configuration '
    'd\'images, pas d\'exposition de variables d\'environnement. Le fichier eslint.config.mjs a 28 regles '
    'desactivees dont no-explicit-any et no-unused-vars, ce qui rend le linting quasiment inutile. '
    'Le tailwind.config.ts est correctement configure avec le systeme de variables CSS de shadcn/ui. '
    'Le tsconfig.json est correct avec le path alias @/* et l\'exclusion du repertoire examples/.'
))

config_rows = [
    ['.env', 'Chemin DB absolu', 'Ne fonctionnera pas dans un autre environnement.'],
    ['next.config.ts', 'Vide', 'Pas de headers de securite, pas de config images, pas de redirects.'],
    ['eslint.config.mjs', '28 regles off', 'Linting inefficace. no-explicit-any et no-unused-vars desactives.'],
    ['Pas de .env par environnement', 'Manquant', 'Pas de separation dev/staging/production.'],
    ['Pas de NEXT_PUBLIC_*', 'Manquant', 'Les URLs API et le nom de l\'app ne sont pas configurables.'],
    ['Python cache dans le projet', 'Mineur', '__pycache__/ avec .pyc dans le repertoire racine.'],
    ['Assets publics obsoletes', 'Mineur', 'next.svg, vercel.svg sont des fichiers Next.js par defaut.'],
]
story.append(make_table(
    ['Element', 'Probleme', 'Impact'],
    [[Paragraph(r[0], cell_style), Paragraph(r[1], cell_center_style),
      Paragraph(r[2], cell_style)] for r in config_rows],
    [0.22, 0.20, 0.58]
))
story.append(Paragraph('Tableau 13 : Problemes de configuration', caption_style))

# ═══════════════════════════════════════════════════════════════
# SECTION 11 - PLAN D'ACTION
# ═══════════════════════════════════════════════════════════════
story.append(Spacer(1, 12))
story.append(add_heading('<b>11. Plan d\'Action Priorise</b>', h1_style, level=0))

story.append(p(
    'Le plan d\'action suivant est organise en 4 phases, de la correction des vulnerabilites critiques '
    'a l\'amelioration continue. Chaque phase est estimee en jours-homme et precedee de ses prerequis. '
    'Les estimations sont basees sur un developpeur senior travaillant a temps plein.'
))

story.append(add_heading('<b>Phase 1 : Corrections critiques (5 jours)</b>', h2_style, level=1))
phase1 = [
    ['Implementer auth JWT/session', '2j', 'Creer middleware.ts, httpOnly cookies, login/setCookie, '
     'logout/clearCookie. Verifier token dans toutes les routes protegees.'],
    ['Proteger /api/admin/stats', '0.5j', 'Ajouter verification auth + role admin.'],
    ['Corriger quiz cote serveur', '1j', 'Stocker les reponses correctes en base, valider cote serveur, '
     'ne jamais envoyer les reponses au client.'],
    ['Empecher XP farming', '0.5j', 'Verifier si module deja complete avant d\'incredmenter le XP.'],
    ['Forcer plan="starter" a l\'inscription', '0.5j', 'Ignorer le champ plan du client dans le register.'],
    ['Corriger route learn/[moduleId]', '0.5j', 'Renommer oduleId] en [moduleId].'],
]
story.append(make_table(
    ['Tache', 'Duree', 'Description'],
    [[Paragraph(r[0], cell_style), Paragraph(r[1], cell_center_style),
      Paragraph(r[2], cell_style)] for r in phase1],
    [0.28, 0.08, 0.64]
))
story.append(Paragraph('Tableau 14 : Phase 1 - Corrections critiques', caption_style))

story.append(add_heading('<b>Phase 2 : Fondations (8 jours)</b>', h2_style, level=1))
phase2 = [
    ['Ajouter schemas Zod pour toutes les routes', '2j', 'Creer des schemas de validation pour chaque endpoint. '
     'Utiliser dans un wrapper de route reutilisable.'],
    ['Creer composants applicatifs', '2j', 'Navbar, Sidebar, PathCard, ModuleCard, ProgressRing, '
     'LevelBadge, DocumentCard, etc. Extraire des pages existantes.'],
    ['Creer hook AuthContext', '1j', 'Remplacer les 12 copies du pattern localStorage par un '
     'contexte React avec Provider, loading states, et redirect.'],
    ['Ajouter rate limiting', '1j', 'Sur les endpoints auth, generate, et assistant. Utiliser '
     'un middleware ou une librairie (rate-limiter-flexible).'],
    ['Refactoriser les donnees statiques', '1j', 'Extraire levelLabels, typeLabels, statusLabels '
     'dans un fichier shared/constants.ts. Supprimer les duplications.'],
    ['Corriger les N+1 queries', '1j', 'Optimiser /progress et /profile avec des requetes '
     'agregees ou des includes Prisma.'],
]
story.append(make_table(
    ['Tache', 'Duree', 'Description'],
    [[Paragraph(r[0], cell_style), Paragraph(r[1], cell_center_style),
      Paragraph(r[2], cell_style)] for r in phase2],
    [0.28, 0.08, 0.64]
))
story.append(Paragraph('Tableau 15 : Phase 2 - Fondations', caption_style))

story.append(add_heading('<b>Phase 3 : Qualite (6 jours)</b>', h2_style, level=1))
phase3 = [
    ['Ajouter tests unitaires (Vitest)', '2j', 'Tests pour les utilitaires, les hooks, les schemas Zod. '
     'Objectif : 60% de couverture sur les fonctions pures.'],
    ['Ajouter tests d\'integration (Playwright)', '2j', 'Tests E2E pour les flux critiques : '
     'inscription, connexion, parcours, generation de document.'],
    ['Corriger accessibilite (WCAG AA)', '1j', 'Ajouter aria-label, role, aria-live, focus trap. '
     'Verificateur : axe-core ou Lighthouse.'],
    ['Convertir pages en SSR quand possible', '1j', 'Paths, leaderboard, certificates, subscription '
     'n\'ont pas besoin d\'etre client components.'],
]
story.append(make_table(
    ['Tache', 'Duree', 'Description'],
    [[Paragraph(r[0], cell_style), Paragraph(r[1], cell_center_style),
      Paragraph(r[2], cell_style)] for r in phase3],
    [0.28, 0.08, 0.64]
))
story.append(Paragraph('Tableau 16 : Phase 3 - Qualite', caption_style))

story.append(add_heading('<b>Phase 4 : Enrichissement (10 jours)</b>', h2_style, level=1))
phase4 = [
    ['Implementer paiement Stripe', '3j', 'Integration Stripe Checkout pour les plans Starter/Pro. '
     'Webhooks pour la gestion des abonnements.'],
    ['Generation PDF des certificats', '1j', 'Utiliser ReportLab ou Puppeteer pour generer '
     'des certificats PDF telechargeables.'],
    ['Mode sombre fonctionnel', '1j', 'Configurer next-themes, ajouter les classes dark: '
     'dans les composants.'],
    ['Notifications temps reel', '1j', 'WebSockets ou Server-Sent Events pour les '
     'notifications instantanees.'],
    ['Dashboard admin avec vraies donnees', '2j', 'Graphiques de revenus reels, CRUD utilisateurs, '
     'gestion des parcours et du contenu.'],
    ['SEO et metadata par page', '1j', 'Metadata API par route, sitemap dynamique, og:image.'],
    ['CI/CD pipeline', '1j', 'GitHub Actions : lint, test, build, deploy automatique.'],
]
story.append(make_table(
    ['Tache', 'Duree', 'Description'],
    [[Paragraph(r[0], cell_style), Paragraph(r[1], cell_center_style),
      Paragraph(r[2], cell_style)] for r in phase4],
    [0.28, 0.08, 0.64]
))
story.append(Paragraph('Tableau 17 : Phase 4 - Enrichissement', caption_style))

# ── Summary ──
story.append(Spacer(1, 12))
story.append(HRFlowable(width="100%", thickness=1.5, color=ACCENT, spaceAfter=8))
story.append(Paragraph(
    '<b>Duree totale estimee : 29 jours-homme (environ 6 semaines)</b>',
    ParagraphStyle('SummaryTotal', fontName=FONT_CN, fontSize=12, leading=18,
                   textColor=ACCENT, alignment=TA_LEFT, spaceAfter=4)
))
story.append(p(
    'Ce plan est progressif : chaque phase renforce les fondations pour la suivante. '
    'Les phases 1 et 2 sont indispensables avant toute mise en production. '
    'Les phases 3 et 4 peuvent etre realisees de maniere iterative apres le lancement initial.'
))

# ── Build ──
doc.multiBuild(story)

# ── Add metadata via pypdf ──
from pypdf import PdfReader, PdfWriter
reader = PdfReader(output_path)
writer = PdfWriter()
for page in reader.pages:
    writer.add_page(page)
writer.add_metadata({
    '/Title': 'TechPath Pro - Audit Complet de Bout en Bout',
    '/Author': 'Z.ai',
    '/Creator': 'Z.ai',
    '/Subject': 'Audit complet du projet TechPath Pro',
})
with open(output_path, 'wb') as f:
    writer.write(f)
print(f"PDF generated: {output_path}")
