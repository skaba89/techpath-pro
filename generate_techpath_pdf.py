#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TechPath Pro - Document de Cadrage Produit
Generate a comprehensive product framing PDF document in French.
"""

import os
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm, mm
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT, TA_JUSTIFY
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, CondPageBreak, KeepTogether, ListFlowable, ListItem,
    HRFlowable
)
from reportlab.platypus.tableofcontents import TableOfContents
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily

# =============================================================================
# COLOR PALETTE
# =============================================================================
PAGE_BG       = colors.HexColor('#f2f3f4')
SECTION_BG    = colors.HexColor('#e8eaeb')
CARD_BG       = colors.HexColor('#e3e6e8')
TABLE_STRIPE  = colors.HexColor('#f3f4f4')
HEADER_FILL   = colors.HexColor('#314651')
COVER_BLOCK   = colors.HexColor('#4a626e')
BORDER        = colors.HexColor('#c7d0d4')
ICON          = colors.HexColor('#3e6376')
ACCENT        = colors.HexColor('#bd4d28')
ACCENT_2      = colors.HexColor('#6ac552')
TEXT_PRIMARY   = colors.HexColor('#1d1f20')
TEXT_MUTED     = colors.HexColor('#737a7d')
SEM_SUCCESS   = colors.HexColor('#40945c')
SEM_WARNING   = colors.HexColor('#9a7b3c')
SEM_ERROR     = colors.HexColor('#9d4840')
SEM_INFO      = colors.HexColor('#4b77a4')
TABLE_HEADER_COLOR = HEADER_FILL
TABLE_HEADER_TEXT = colors.white
TABLE_ROW_EVEN = colors.white
TABLE_ROW_ODD = TABLE_STRIPE

# =============================================================================
# FONT REGISTRATION
# =============================================================================
pdfmetrics.registerFont(TTFont('Times New Roman', '/usr/share/fonts/truetype/english/Times-New-Roman.ttf'))
pdfmetrics.registerFont(TTFont('Calibri', '/usr/share/fonts/truetype/english/calibri-regular.ttf'))
pdfmetrics.registerFont(TTFont('SimHei', '/usr/share/fonts/truetype/chinese/SimHei.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuSans', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))

registerFontFamily('Times New Roman', normal='Times New Roman', bold='Times New Roman')
registerFontFamily('Calibri', normal='Calibri', bold='Calibri')
registerFontFamily('SimHei', normal='SimHei', bold='SimHei')

# =============================================================================
# PAGE DIMENSIONS
# =============================================================================
PAGE_W, PAGE_H = A4
LEFT_MARGIN = 72
RIGHT_MARGIN = 72
TOP_MARGIN = 60
BOTTOM_MARGIN = 60
AVAILABLE_WIDTH = PAGE_W - LEFT_MARGIN - RIGHT_MARGIN  # ~451pt

# =============================================================================
# STYLES
# =============================================================================
styles = getSampleStyleSheet()

style_body = ParagraphStyle(
    'BodyFR',
    parent=styles['Normal'],
    fontName='Times New Roman',
    fontSize=10.5,
    leading=18,
    alignment=TA_LEFT,
    textColor=TEXT_PRIMARY,
    spaceAfter=8,
    spaceBefore=2,
)

style_h1 = ParagraphStyle(
    'H1FR',
    parent=styles['Heading1'],
    fontName='Times New Roman',
    fontSize=20,
    leading=26,
    alignment=TA_LEFT,
    textColor=ACCENT,
    spaceBefore=20,
    spaceAfter=12,
)

style_h2 = ParagraphStyle(
    'H2FR',
    parent=styles['Heading2'],
    fontName='Times New Roman',
    fontSize=16,
    leading=22,
    alignment=TA_LEFT,
    textColor=HEADER_FILL,
    spaceBefore=16,
    spaceAfter=8,
)

style_h3 = ParagraphStyle(
    'H3FR',
    parent=styles['Heading3'],
    fontName='Times New Roman',
    fontSize=13,
    leading=18,
    alignment=TA_LEFT,
    textColor=TEXT_PRIMARY,
    spaceBefore=12,
    spaceAfter=6,
)

style_bullet = ParagraphStyle(
    'BulletFR',
    parent=style_body,
    fontSize=10,
    leading=16,
    leftIndent=20,
    bulletIndent=8,
    spaceBefore=2,
    spaceAfter=2,
)

style_table_header = ParagraphStyle(
    'TableHeaderFR',
    fontName='Times New Roman',
    fontSize=11,
    leading=14,
    alignment=TA_CENTER,
    textColor=TABLE_HEADER_TEXT,
)

style_table_cell = ParagraphStyle(
    'TableCellFR',
    fontName='Times New Roman',
    fontSize=10,
    leading=14,
    alignment=TA_LEFT,
    textColor=TEXT_PRIMARY,
)

style_table_cell_center = ParagraphStyle(
    'TableCellCenterFR',
    fontName='Times New Roman',
    fontSize=10,
    leading=14,
    alignment=TA_CENTER,
    textColor=TEXT_PRIMARY,
)

style_muted = ParagraphStyle(
    'MutedFR',
    parent=style_body,
    fontSize=9.5,
    leading=14,
    textColor=TEXT_MUTED,
)

style_part_title = ParagraphStyle(
    'PartTitleFR',
    fontName='Times New Roman',
    fontSize=24,
    leading=30,
    alignment=TA_CENTER,
    textColor=ACCENT,
    spaceBefore=40,
    spaceAfter=20,
)

# =============================================================================
# CUSTOM DOC TEMPLATE WITH TOC SUPPORT
# =============================================================================
from reportlab.platypus.doctemplate import PageTemplate, BaseDocTemplate, Frame
# TocEntry is handled internally by the notification system

class TocDocTemplate(BaseDocTemplate):
    """Custom doc template that supports Table of Contents with multiBuild."""

    def __init__(self, filename, **kwargs):
        BaseDocTemplate.__init__(self, filename, **kwargs)
        frame = Frame(
            LEFT_MARGIN, BOTTOM_MARGIN,
            AVAILABLE_WIDTH, PAGE_H - TOP_MARGIN - BOTTOM_MARGIN,
            id='normal'
        )
        template = PageTemplate(id='main', frames=frame, onPage=self._on_page)
        self.addPageTemplates([template])
        self.page_count = 0

    def _on_page(self, canvas, doc):
        """Draw page header/footer."""
        canvas.saveState()
        # Footer: page number
        canvas.setFont('Times New Roman', 9)
        canvas.setFillColor(TEXT_MUTED)
        page_num = canvas.getPageNumber()
        canvas.drawCentredString(PAGE_W / 2, 30, f"Page {page_num}")
        # Footer line
        canvas.setStrokeColor(BORDER)
        canvas.setLineWidth(0.5)
        canvas.line(LEFT_MARGIN, 42, PAGE_W - RIGHT_MARGIN, 42)
        # Header line
        canvas.line(LEFT_MARGIN, PAGE_H - 45, PAGE_W - RIGHT_MARGIN, PAGE_H - 45)
        # Header text
        canvas.setFont('Times New Roman', 8)
        canvas.setFillColor(TEXT_MUTED)
        canvas.drawString(LEFT_MARGIN, PAGE_H - 40, "TechPath Pro - Document de Cadrage Produit")
        canvas.drawRightString(PAGE_W - RIGHT_MARGIN, PAGE_H - 40, "Confidentiel")
        canvas.restoreState()

    def afterFlowable(self, flowable):
        """Register TOC entries for headings."""
        if isinstance(flowable, Paragraph):
            style = flowable.style.name
            text = flowable.getPlainText()
            if style == 'H1FR':
                key = f'h1_{self.seq.nextf("heading1")}'
                self.canv.bookmarkPage(key)
                self.canv.addOutlineEntry(text, key, 0, 0)
                self.notify('TOCEntry', (0, text, self.page, key))
            elif style == 'H2FR':
                key = f'h2_{self.seq.nextf("heading2")}'
                self.canv.bookmarkPage(key)
                self.canv.addOutlineEntry(text, key, 1, 0)
                self.notify('TOCEntry', (1, text, self.page, key))
            elif style == 'PartTitleFR':
                key = f'part_{self.seq.nextf("part")}'
                self.canv.bookmarkPage(key)
                self.canv.addOutlineEntry(text, key, 0, 0)
                self.notify('TOCEntry', (0, text, self.page, key))


# =============================================================================
# HELPER FUNCTIONS
# =============================================================================

def add_heading(story, text, level=1):
    """Add a heading with proper style and orphan prevention."""
    if level == 0:
        style = style_part_title
    elif level == 1:
        style = style_h1
    elif level == 2:
        style = style_h2
    else:
        style = style_h3
    story.append(CondPageBreak(60))
    story.append(Paragraph(text, style))


def add_body(story, text):
    """Add a body paragraph."""
    story.append(Paragraph(text, style_body))


def add_muted(story, text):
    """Add muted/secondary text."""
    story.append(Paragraph(text, style_muted))


def add_spacer(story, height=8):
    """Add vertical space."""
    story.append(Spacer(1, height))


def add_hr(story):
    """Add a horizontal rule."""
    story.append(HRFlowable(
        width="100%", thickness=0.5, color=BORDER,
        spaceBefore=6, spaceAfter=6
    ))


def add_bullet_list(story, items):
    """Add a bullet list from a list of strings."""
    for item in items:
        story.append(Paragraph(f"&bull; {item}", style_bullet))


def make_table(headers, rows, col_widths=None):
    """Create a formatted table with Paragraph cells."""
    # Build header row
    header_cells = [Paragraph(h, style_table_header) for h in headers]

    # Build data rows
    data = [header_cells]
    for row in rows:
        row_cells = [Paragraph(str(c), style_table_cell) for c in row]
        data.append(row_cells)

    if col_widths is None:
        n_cols = len(headers)
        col_widths = [AVAILABLE_WIDTH / n_cols] * n_cols

    t = Table(data, colWidths=col_widths, repeatRows=1)

    # Build style commands
    style_cmds = [
        ('BACKGROUND', (0, 0), (-1, 0), TABLE_HEADER_COLOR),
        ('TEXTCOLOR', (0, 0), (-1, 0), TABLE_HEADER_TEXT),
        ('FONTNAME', (0, 0), (-1, 0), 'Times New Roman'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
        ('GRID', (0, 0), (-1, -1), 0.5, BORDER),
    ]
    # Alternating row colors
    for i in range(1, len(data)):
        bg = TABLE_ROW_EVEN if i % 2 == 1 else TABLE_ROW_ODD
        style_cmds.append(('BACKGROUND', (0, i), (-1, i), bg))

    t.setStyle(TableStyle(style_cmds))
    return t


# =============================================================================
# DOCUMENT CONTENT
# =============================================================================

def build_document():
    """Build the full document and return list of flowables."""
    story = []

    # =========================================================================
    # TABLE OF CONTENTS
    # =========================================================================
    story.append(Paragraph("Table des Matieres", style_h1))
    story.append(Spacer(1, 12))

    toc = TableOfContents()
    toc.levelStyles = [
        ParagraphStyle('TOC0', fontName='Times New Roman', fontSize=13, leading=20,
                       leftIndent=0, spaceBefore=8, spaceAfter=4, textColor=ACCENT),
        ParagraphStyle('TOC1', fontName='Times New Roman', fontSize=11, leading=18,
                       leftIndent=20, spaceBefore=4, spaceAfter=2, textColor=HEADER_FILL),
        ParagraphStyle('TOC2', fontName='Times New Roman', fontSize=10, leading=16,
                       leftIndent=40, spaceBefore=2, spaceAfter=1, textColor=TEXT_PRIMARY),
    ]
    story.append(toc)
    story.append(PageBreak())

    # =========================================================================
    # PARTIE 1 - VISION PRODUIT
    # =========================================================================
    add_heading(story, "PARTIE 1 - VISION PRODUIT", 0)

    # --- Section 1: Vision globale ---
    add_heading(story, "1. Vision globale", 1)
    add_body(story,
        "TechPath Pro est une plateforme SaaS de formation technique intelligente qui transforme "
        "des debutants absolus en experts operationnels, prets pour des missions client en entreprise. "
        "La vision fondatrice repose sur un constat simple mais puissant : il existe un fossé considerable "
        "entre les competences theoriques acquises en formation et les competences pratiques requises "
        "en milieu professionnel. TechPath Pro comble ce fosse en proposant un parcours pedagogique "
        "guidé, progressif et fondamentalement pratique, allant de zero jusqu'a la mise en production "
        "de projets reels."
    )
    add_body(story,
        "La plateforme s'appuie sur plus de trente annees d'expertise accumulees dans le domaine "
        "de la formation technique professionnelle. Cette expertise, jusqu'a present reservee aux "
        "entreprises et aux consultants seniors, est democrtisee grace a l'intelligence artificielle "
        "et a un moteur de personnalisation pedagogique avancé. Chaque apprenant beneficie d'un "
        "parcours sur-mesure qui s'adapte en temps reel a son niveau, a ses progres et a ses objectifs "
        "professionnels specifiques. Le systeme ne se contente pas de delivrer du contenu : il accompagne, "
        "evalue, corrige et oriente l'apprenant a chaque etape de son evolution."
    )
    add_body(story,
        "La vision a long terme de TechPath Pro est de devenir la reference mondiale en matière de "
        "formation technique operationnelle. L'objectif est qu'aucun apprenant ne quitte la plateforme "
        "sans etre veritablement preparé aux exigences concretes du marche du travail. Cela implique "
        "non seulement la maitrise technique, mais aussi la preparation aux entretiens d'embauche, "
        "la gestion de missions client, et la capacite a evoluer en autonomie dans un environnement "
        "professionnel en perpetuelle evolution. TechPath Pro ne forme pas des etudiants : il forme "
        "des professionnels operationnels, capables de creer de la valeur des leur premier jour en entreprise."
    )

    # --- Section 2: Positionnement marche ---
    add_heading(story, "2. Positionnement marche", 1)
    add_body(story,
        "TechPath Pro se positionne sur le marche EdTech en tant que plateforme premium de formation "
        "technique professionnelle, a destination tant des particuliers (B2C) que des entreprises et "
        "organismes de formation (B2B). Contrairement aux plateformes generalistes comme Coursera, "
        "Udemy ou Pluralsight qui proposent des catalogues de cours independants, TechPath Pro offre "
        "un parcours integral et structure allant de l'initiation a l'expertise operationnelle. Le "
        "positionnement est clairement differenciant : nous ne vendons pas des cours, nous vendons "
        "des transformations professionnelles completes et mesurables."
    )
    add_body(story,
        "Le marche cible principal est compose de professionnels en reconversion, de juniors cherchant "
        "a accelerer leur montee en competences, et d'entreprises souhaitant internaliser ou industrialiser "
        "leur formation technique. Le marche secondaire comprend les organismes de formation, les "
        "consultants independants et les ecoles d'ingenieur cherchant a completer leur offre pedagogique. "
        "En termes de segmentation geographique, la priorite initiale est le marche francophone europeen "
        "(France, Belgique, Suisse, Luxembourg, Quebec), avec une expansion prevue vers le marche "
        "anglophone a moyen terme."
    )
    add_body(story,
        "Le modele economique repose sur un systeme freemium avec trois niveaux d'abonnement : "
        "Starter (gratuit, acces limite), Pro (abonnement mensuel, acces complet au parcours individuel) "
        "et Enterprise (abonnement annuel par equipe, avec fonctionnalites de gestion et de personnalisation "
        "avancees). Ce positionnement premium permet de maintenir un niveau de qualite eleve tout en "
        "assurant la viabilite economique de la plateforme. L'objectif est d'atteindre un ARPU (Average "
        "Revenue Per User) significativement superieur a celui des plateformes generalistes, justifie "
        "par la valeur ajoutee mesurable que represente un apprenant veritablement operationnel."
    )

    # --- Section 3: Proposition de valeur ---
    add_heading(story, "3. Proposition de valeur", 1)
    add_body(story,
        "La proposition de valeur centrale de TechPath Pro peut se resumer en une phrase : plus de "
        "trente ans d'expertise en formation technique professionnelle, democrtisee par l'intelligence "
        "artificielle, pour transformer un debutant absolu en expert operationnel en un temps record. "
        "Cette proposition se decline en trois piliers fondamentaux qui structurent l'ensemble de "
        "l'offre produit et qui constituent la promesse faite a chaque apprenant et a chaque entreprise."
    )
    add_body(story,
        "Le premier pilier est l'expertise democrtisee. Les methodes pedagogiques, les structures "
        "de contenu et les parcours de formation qui ont fait leurs preuves pendant trois decennies "
        "sont integres au coeur du systeme. L'IA ne remplace pas cette expertise : elle la rend "
        "accessible a tous, a tout moment, a un cout sans commune mesure avec celui d'un formateur "
        "senior en presentationnel. Le deuxieme pilier est le parcours end-to-end. L'apprenant ne "
        "navigue pas au hasard dans un catalogue : il suit un chemin structure et personnalise, "
        "depuis les fondamentaux jusqu'a la mise en situation professionnelle reelle, incluant des "
        "projets fil rouge, des projets finals complets et des simulations de missions client."
    )
    add_body(story,
        "Le troisieme pilier est la mesure objective des competences. A chaque etape du parcours, "
        "le systeme evalue de maniere objective et quantifiable le niveau reel de l'apprenant, "
        "fournissant des indicateurs clairs et actionables. Cette evaluation n'est pas un simple "
        "QCM : elle inclut des exercices pratiques, des projets tutorés, des mises en situation "
        "et des evaluations par les pairs. Le resultat est un tableau de competences precis et "
        "verifiable, que l'apprenant peut presenter a un employeur potentiel et que l'entreprise "
        "peut utiliser pour piloter sa strategie de montee en competences."
    )

    # Value proposition table
    add_spacer(story, 8)
    vp_headers = ["Pilier", "Description", "Benefice apprenant", "Benefice entreprise"]
    vp_rows = [
        ["Expertise democrtisee", "30+ ans de savoir-faire pedagogique integre dans le moteur IA",
         "Acces a un encadrement de qualite senior a un cout abordable",
         "Formation de qualite professionnelle sans recourir a des formateurs externes couteux"],
        ["Parcours end-to-end", "De zero a operationnel : onboarding, formation, projets, missions simulees",
         "Progression structuree et guidee, pas de perte de temps dans un catalogue",
         "Garantie que chaque apprenant atteint un niveau operationnel verifiable"],
        ["Mesure objective", "Evaluation continue, multi-format, quantifiable et certifiable",
         "Visibilite claire sur ses competences reelles et ses lacunes",
         "Pilotage data-driven de la formation, ROI mesurable"],
    ]
    story.append(make_table(vp_headers, vp_rows, [80, 120, 125, 126]))

    # =========================================================================
    # PARTIE 2 - PERSONAS ET AUDIENCES
    # =========================================================================
    story.append(PageBreak())
    add_heading(story, "PARTIE 2 - PERSONAS ET AUDIENCES", 0)

    # --- Section 4: Personas detailles ---
    add_heading(story, "4. Personas detailles", 1)
    add_body(story,
        "La conception de TechPath Pro repose sur une comprehension approfondie des differents "
        "profils d'utilisateurs qui interagiront avec la plateforme. Six personas principaux ont "
        "ete identifies, chacun representant un segment distinct avec des besoins, des motivations "
        "et des contraintes specifiques. Ces personas guident l'ensemble des decisions produit, "
        "de la conception de l'interface utilisateur a la definition des parcours pedagogiques, "
        "en passant par le modele economique et la strategie de communication."
    )
    add_body(story,
        "Chaque persona a ete construit a partir d'entretiens qualitatifs, d'analyses de marche "
        "et de retours d'experience accumules au fil des annees. Ils ne sont pas des stereotypes "
        "mais des archetypes fideles a la realite du marche. Leur description inclut non seulement "
        "des caracteristiques demographiques, mais egalement des elements psychographiques, des "
        "frustrations, des aspirations et des indicateurs de succes qui permettent de mesurer "
        "l'adequation de la plateforme a leurs besoins."
    )

    add_spacer(story, 8)
    persona_headers = ["Persona", "Profil", "Besoins principaux", "Frustrations", "Indicateur de succes"]
    persona_rows = [
        ["Debutant absolu",
         "Carriere en reconversion, zero experience technique, motive mais perdu",
         "Structure claire, progression pas-a-pas, accompagnement bienveillant",
         "Trop de choix, jargon technique, sentiment d'imposture",
         "Premier projet fonctionnel deploye en moins de 3 mois"],
        ["Junior technique",
         "1-2 ans d'experience, bases acquises mais manque de profondeur et de pratique",
         "Approfondissement, projets reels, preparation aux entretiens techniques",
         "Cours trop basiques ou trop avances, manque de feedback",
         "Passage a un poste intermediaire en moins de 6 mois"],
        ["Ingenieur intermediaire",
         "3-5 ans d'experience, specialise mais souhaite elargir son spectre",
         "Veille technologique, montee en competences rapide sur de nouvelles technos",
         "Manque de temps, contenu pas assez cible, pas assez pratique",
         "Maitrise d'une nouvelle technologie operationnelle en 4 semaines"],
        ["Senior en repositionnement",
         "10+ ans d'experience, expert dans un domaine, souhaite pivoter vers un nouveau secteur",
         "Parcours accelere, validation des competences existantes, certification",
         "Redondance avec ses connaissances, rythme trop lent",
         "Reconversion reussie avec certification en moins de 4 mois"],
        ["Consultant / Freelance",
         "Independant, doit maintenir et elargir ses competences pour rester competitif",
         "Formation rapide, certificats valorisants, veille strategique",
         "Couts de formation eleves, manque de reconnaissance formelle",
         "Acquisition de 2+ nouveaux clients grace a de nouvelles competences"],
        ["Entreprise / Equipe",
         "Responsable formation ou CTO, doit monter en competences une equipe entiere",
         "Suivi centralise, personnalisation par profil, ROI mesurable",
         "Manque de visibilite sur les progres, contenu generique, pas d'integration",
         "90% de l'equipe certifiee sur les technologies cibles en 6 mois"],
    ]
    story.append(make_table(persona_headers, persona_rows, [70, 90, 100, 95, 96]))

    # --- Section 5: Parcours utilisateurs ---
    add_heading(story, "5. Parcours utilisateurs", 1)
    add_body(story,
        "Chaque persona suit un parcours utilisateur specifique au sein de TechPath Pro, concu "
        "pour maximiser l'engagement et la reussite. Le parcours du Debutant absolu commence par "
        "un onboarding interactif qui evalue son niveau de depart, identifie ses objectifs "
        "professionnels et construit un chemin d'apprentissage personnalise. Il est guide pas-a-pas "
        "a travers les fondamentaux, avec des points de controle frequents et un soutien "
        "pedagogique renforce. Le parcours integre des micro-victoires regulieres pour maintenir "
        "la motivation, comme le deploiement d'une premiere application simple des les premières semaines."
    )
    add_body(story,
        "Le Junior technique beneficie d'un parcours accelere qui valide ses acquis existants "
        "grace a un systeme de placement avance, puis l'oriente vers les modules qui combleront "
        "ses lacunes specifiques. Son parcours met l'accent sur la pratique professionnelle : "
        "exercices de type real-world, projets en conditions reelles et preparation aux entretiens "
        "techniques. L'Ingenieur intermediaire, quant a lui, a un parcours oriente veille et "
        "specialisation rapide. Il peut acceder directement aux modules avances, suivre des parcours "
        "de veille technologique personnalises et valider ses competences par des projets concrets "
        "en un temps record."
    )
    add_body(story,
        "Le Senior en repositionnement suit un parcours intensif qui capitalise sur son experience "
        "existante tout en l'accelerant dans son nouveau domaine. Le systeme identifie les competences "
        "transferables et cree des passerelles pedagogiques qui evitent la redondance. Le Consultant "
        "freelance a un parcours flexible et modulaire, optimise pour le just-in-time learning : "
        "il peut piocher des modules specifiques en fonction des besoins de ses missions, tout en "
        "construisant progressivement un portfolio de certifications valorisantes. Enfin, le parcours "
        "Entreprise est concu pour le gestionnaire : il lui permet de creer des academies internes, "
        "d'assigner des parcours a ses collaborateurs et de suivre en temps reel les progres de son equipe."
    )

    # --- Section 6: Roles utilisateurs ---
    add_heading(story, "6. Roles utilisateurs", 1)
    add_body(story,
        "Le systeme de roles de TechPath Pro est concu pour offrir une experience adaptee a chaque "
        "type d'utilisateur tout en garantissant la securite et la coherence des donnees. Cinq roles "
        "principaux ont ete definis, chacun avec des permissions et des fonctionnalites specifiques. "
        "Le role Apprenant (Learner) est le role de base : il donne acces aux parcours pedagogiques, "
        "aux exercices, aux projets et au suivi de progression. Le role Formateur (Instructor) permet "
        "de creer et de gerer du contenu pedagogique, de suivre les apprenants assignés et de fournir "
        "des retours detailles sur les projets."
    )
    add_body(story,
        "Le role Manager est dedie aux responsables d'equipe en entreprise : il offre une vue "
        "agregee des progres de l'equipe, la possibilite d'assigner des parcours, de definir des "
        "objectifs et de generer des rapports de competences. Le role Administrateur (Admin) a un "
        "acces complet a la gestion de la plateforme : gestion des utilisateurs, configuration des "
        "parametres, acces aux logs et aux metriques systeme. Enfin, le role Super-Administrateur "
        "est reserve a l'equipe TechPath Pro : il controle les parametres globaux de la plateforme, "
        "gere les abonnements, les integrations et les mises a jour."
    )

    add_spacer(story, 8)
    role_headers = ["Role", "Permissions principales", "Cas d'usage"]
    role_rows = [
        ["Apprenant (Learner)", "Acces parcours, exercices, projets, suivi personnel, certifications",
         "Apprentissage individuel, progression personnelle"],
        ["Formateur (Instructor)", "Creation/gestion contenu, suivi apprenants, feedback projets",
         "Animation de sessions, creation de parcours pedagogiques"],
        ["Manager", "Vue equipe, assignation parcours, objectifs, rapports competences",
         "Pilotage formation equipe, planification montee en competences"],
        ["Administrateur (Admin)", "Gestion utilisateurs, configuration, logs, metriques",
         "Administration quotidienne de la plateforme entreprise"],
        ["Super-Admin", "Parametres globaux, abonnements, integrations, mises a jour",
         "Gestion plateforme SaaS, support niveau 3"],
    ]
    story.append(make_table(role_headers, role_rows, [100, 180, 171]))

    # =========================================================================
    # PARTIE 3 - MODULES FONCTIONNELS
    # =========================================================================
    story.append(PageBreak())
    add_heading(story, "PARTIE 3 - MODULES FONCTIONNELS", 0)

    # --- Section 7: Module d'onboarding intelligent ---
    add_heading(story, "7. Module d'onboarding intelligent", 1)
    add_body(story,
        "Le module d'onboarding intelligent constitue le premier point de contact entre l'apprenant "
        "et TechPath Pro. Il est concu pour creer une experience d'entree fluide, engageante et "
        "personnalisee qui pose les bases d'une relation de confiance avec la plateforme. Des l'inscription, "
        "le systeme deploye un questionnaire adaptatif qui evalue le niveau technique actuel de "
        "l'apprenant, ses objectifs professionnels a court et moyen terme, ses preferences "
        "d'apprentissage et ses contraintes de temps. Ce questionnaire n'est pas statique : il "
        "s'adapte en temps reel en fonction des reponses precedentes pour affiner l'evaluation."
    )
    add_body(story,
        "A l'issue du questionnaire, le systeme genere un profil d'apprentissage complet qui inclut "
        "une estimation du niveau actuel sur une echelle de 0 a 5, une liste des competences "
        "acquises et des lacunes identifiees, et une recommandation de parcours personnalise. "
        "L'apprenant peut accepter le parcours recommande ou le personnaliser davantage. Le module "
        "integre egalement un systeme de placement qui permet aux apprenants ayant deja des "
        "competences de passer les modules de base et de commencer directement a un niveau avance. "
        "Ce systeme utilise des quiz de placement, des exercices pratiques et des entretiens "
        "techniques simules pour evaluer avec precision le niveau reel."
    )
    add_body(story,
        "L'onboarding comprend egalement une visite guidee de la plateforme, la mise en place "
        "de notifications personnalisees pour maintenir l'engagement, et l'integration avec les "
        "outils de productivite de l'apprenant (calendrier, Slack, etc.). Un tableau de bord "
        "personnalise est genere automatiquement, affichant le parcours recommande, les objectifs "
        "a court terme, et les premieres actions a realiser. L'objectif est que l'apprenant "
        "comprenne en moins de dix minutes la valeur de la plateforme et commence son premier "
        "module d'apprentissage dans la premiere heure."
    )

    # --- Section 8: Moteur de personnalisation pedagogique ---
    add_heading(story, "8. Moteur de personnalisation pedagogique", 1)
    add_body(story,
        "Le moteur de personnalisation pedagogique est le coeur intelligent de TechPath Pro. Il "
        "utilise des algorithmes d'apprentissage automatique et des modeles de langage (LLM) pour "
        "adapter en temps reel le contenu, le rythme et la difficulte de l'apprentissage a chaque "
        "apprenant. Le moteur analyse en permanence les interactions de l'apprenant : temps passe "
        "sur chaque module, taux de reussite aux exercices, types d'erreurs commises, frequence "
        "de consultation des ressources supplementaires et patterns de navigation."
    )
    add_body(story,
        "Sur la base de ces donnees, le moteur ajuste dynamiquement plusieurs parametres : le niveau "
        "de detail des explications (trois niveaux de profondeur : synthetique, standard, approfondi), "
        "le type et la difficulte des exercices proposes, le rythme de progression dans le parcours, "
        "et les recommandations de revision ou d'approfondissement. Le moteur est capable d'identifier "
        "les concepts mal compris et de proposer des exercices complementaires cibles avant de "
        "passer a l'etape suivante, evitant ainsi l'accumulation de lacunes qui compromettrait "
        "la progression future."
    )
    add_body(story,
        "Le moteur integre egalement un systeme de detection de demotivation qui analyse les signaux "
        "faibles (baisse de frequence de connexion, temps de session decroissant, taux d'abandon "
        "en hausse) et declenche des actions correctives : messages d'encouragement personnalises, "
        "ajustement de la difficulte, propositions de pauses ou de changement de module, et "
        "notification au formateur ou au manager si necessaire. Ce systeme proactif est essentiel "
        "pour maintenir un taux d'engagement eleve et reduire le churn."
    )

    # --- Section 9: Module de veille technologique ---
    add_heading(story, "9. Module de veille technologique", 1)
    add_body(story,
        "Le module de veille technologique est une fonctionnalite distinctive de TechPath Pro qui "
        "permet aux apprenants et aux entreprises de rester a jour dans un environnement technique "
        "en evolution rapide. Le module collecte automatiquement des informations provenant de "
        "sources variees : blogs techniques, documentation officielle, repositories GitHub, "
        "publications de recherche, forums specialises et reseaux sociaux professionnels. Les "
        "sources couvrent l'ensemble des technologies trackees par la plateforme : langages de "
        "programmation, frameworks, outils DevOps, bases de donnees, cloud providers et tendances "
        "emergentes."
    )
    add_body(story,
        "Le moteur de veille utilise des modeles de traitement du langage naturel (NLP) pour filtrer, "
        "classifier et prioriser les informations collectees. Il genere des resumees synthetiques "
        "des evolutions importantes, identifie les tendances emergentes et evalue l'impact potentiel "
        "de chaque evolution sur les parcours pedagogiques existants. Lorsqu'une mise a jour "
        "significative est detectee (par exemple, une nouvelle version majeure d'un framework, "
        "une vulnerabilite de securite critique, ou l'emergence d'une nouvelle technologie), le "
        "systeme alerte automatiquement les apprenants concernes et propose des modules de mise "
        "a jour ou d'adaptation."
    )
    add_body(story,
        "Pour les entreprises, le module de veille offre une vue agregee des tendances technologiques "
        "pertinentes pour leur secteur d'activite, avec des recommandations strategiques sur les "
        "competences a developper en priorite. Les managers peuvent configurer des alertes personnalisees "
        "et recevoir des rapports periodiques sur l'evolution du paysage technologique. Le module "
        "integre egalement un systeme de benchmark qui compare le niveau technologique de l'equipe "
        "aux standards du marche, identifiant les ecarts et proposant des plans d'action pour les combler."
    )

    # --- Section 10: Module de parcours guidés ---
    add_heading(story, "10. Module de parcours guidés", 1)
    add_body(story,
        "Le module de parcours guidés constitue l'armature pedagogique de TechPath Pro. Il propose "
        "des parcours complets et structures qui guident l'apprenant depuis les fondamentaux d'une "
        "technologie jusqu'a sa maitrise operationnelle en production. Chaque parcours est construit "
        "selon une logique de progression en six niveaux (Niveau 0 a Niveau 5), avec des objectifs "
        "clairs et mesurables a chaque palier. Le Niveau 0 correspond a la decouverte et a l'initiation, "
        "tandis que le Niveau 5 represente l'expertise avancee avec la capacite a concevoir des "
        "architectures complexes et a encadrer des equipes techniques."
    )
    add_body(story,
        "Chaque niveau d'un parcours est compose de modules thematiques qui incluent des cours "
        "theoriques a trois niveaux de profondeur, des exercices pratiques progressifs, des "
        "mini-projets integratifs, et des evaluations formatives et sommatives. Les parcours "
        "sont interconnectes : un apprenant peut suivre un parcours principal (par exemple, "
        "Developpeur Full-Stack) tout en explorant des parcours transversaux (DevOps, Securite, "
        "Architecture) qui enrichissent sa competence globale. Le systeme gere automatiquement "
        "les prerequis et les dependances entre modules, garantissant que l'apprenant dispose "
        "toujours des bases necessaires pour aborder un nouveau sujet."
    )
    add_body(story,
        "Les parcours guidés integrent des points de decision qui permettent a l'apprenant de "
        "personnaliser son chemin en fonction de ses objectifs specifiques. Par exemple, un "
        "apprenant visant un poste de developpeur backend pourra approfondir les bases de donnees "
        "et les API, tandis qu'un apprenant oriente frontend mettra l'accent sur les frameworks "
        "UI et l'experience utilisateur. Le module propose egalement des parcours thematiques "
        "courts pour les professionnels souhaitant acquérir rapidement une competence specifique, "
        "comme la migration vers AWS, l'adoption de Kubernetes ou l'apprentissage d'un nouveau "
        "langage de programmation."
    )

    # --- Section 11: Generateur de documents de formation ---
    add_heading(story, "11. Generateur de documents de formation", 1)
    add_body(story,
        "Le generateur de documents de formation est un outil puissant qui permet de creer "
        "automatiquement des documents pedagogiques structures et de qualite professionnelle. "
        "Chaque document est genere selon un template obligatoire a 24 champs qui garantit la "
        "completude, la coherence et la qualite du contenu. Ce template inclut des sections "
        "obligatoires comme les objectifs pedagogiques, les prerequis, le plan de cours, les "
        "exercices pratiques, les projets associes, les criteres d'evaluation et les ressources "
        "complementaires. Le generateur utilise l'IA pour produire des brouillons initiaux que "
        "les formateurs peuvent ensuite affiner et personnaliser."
    )
    add_body(story,
        "Le systeme de generation est concu pour assurer la coherence entre les differents documents "
        "d'un meme parcours. Il verifie automatiquement la presence des prerequis, l'adequation "
        "des exercices avec les objectifs pedagogiques, et la progression logique du contenu. "
        "Les documents generes sont disponibles en plusieurs formats : PDF pour la consultation, "
        "HTML pour l'affichage en ligne, et Markdown pour l'edition collaborative. Le generateur "
        "supporte egalement la creation de supports visuels : diagrammes d'architecture, schemas "
        "de base de donnees, organigrammes et infographies pedagogiques."
    )
    add_body(story,
        "Pour les entreprises, le generateur offre la possibilite de creer des documents de formation "
        "personnalises qui integrent les specificites de l'entreprise : stack technique interne, "
        "normes de codage, processus de deploiement et bonnes pratiques maison. Cette personnalisation "
        "est essentielle pour garantir que la formation est directement applicable dans le contexte "
        "professionnel de l'apprenant. Le generateur maintient un historique de versions qui permet "
        "de suivre l'evolution des documents et de revenir a une version anterieure si necessaire."
    )

    # --- Section 12: Generateur d'exercices ---
    add_heading(story, "12. Generateur d'exercices", 1)
    add_body(story,
        "Le generateur d'exercices cree automatiquement des exercices pratiques adaptes au niveau "
        "et aux besoins de chaque apprenant. Le systeme peut produire une grande variete de types "
        "d'exercices : questions a choix multiples, completion de code, refactoring, debugging, "
        "conception d'architecture, ecriture de tests unitaires, optimisation de performances et "
        "resolution de problemes ouverts. Chaque exercice est genere avec un enonce detaille, "
        "un jeu de donnees de test, une solution de reference et une grille d'evaluation."
    )
    add_body(story,
        "Le moteur de generation utilise des templates parametrables qui permettent de creer des "
        "variations infinies d'un meme type d'exercice, evitant ainsi la memorisation des solutions. "
        "Par exemple, un exercice de debugging peut generer des bugs differents a chaque tentative, "
        "avec des niveaux de difficulte adaptes au profil de l'apprenant. Le systeme integre un "
        "environnement d'execution en bac a sable qui permet a l'apprenant de tester son code en "
        "temps reel, avec un feedback immediat sur la correction et la qualite de sa solution."
    )
    add_body(story,
        "Les exercices sont classes par niveau de difficulte (debutant, intermediaire, avance, expert) "
        "et par competence ciblee (comprehension, application, analyse, synthese, evaluation). "
        "Le generateur assure une couverture equilibree de toutes les competences ciblees dans "
        "chaque module, en s'appuyant sur la taxonomie de Bloom pour garantir une progression "
        "pedagogique coherente. Les exercices avances peuvent inclure des contraintes supplementaires "
        "comme des limites de temps, des restrictions de ressources ou des exigences de qualite "
        "de code qui simulent les conditions reelles de travail."
    )

    # --- Section 13: Generateur de mini-projets ---
    add_heading(story, "13. Generateur de mini-projets", 1)
    add_body(story,
        "Le generateur de mini-projets cree des projets pratiques de courte duree (1 a 3 jours) "
        "qui permettent a l'apprenant de mettre en pratique les competences acquises dans un "
        "module specifique. Contrairement aux exercices isoles, les mini-projets necessitent "
        "l'integration de plusieurs competences dans un contexte coherent. Par exemple, un "
        "mini-projet de niveau intermediaire en developpement web pourrait consister a creer "
        "une API REST avec authentification, persistance en base de donnees et tests unitaires, "
        "le tout deploye dans un environnement conteneurise."
    )
    add_body(story,
        "Chaque mini-projet est genere avec un cahier des charges detaille incluant les objectifs, "
        "les contraintes techniques, les criteres d'acceptation, un jeu de donnees de depart et "
        "une grille d'evaluation. Le generateur produit egalement une solution de reference commentee "
        "que le formateur peut utiliser pour l'evaluation. Les mini-projets sont conçus pour etre "
        "realises en autonomie, mais le systeme offre un accompagnement progressif : indices, "
        "indices supplementaires et enfin solution partielle en cas de blocage prolonge."
    )
    add_body(story,
        "Le catalogue de mini-projets couvre l'ensemble des technologies et des domaines proposes "
        "sur la plateforme : developpement frontend et backend, DevOps, data engineering, "
        "securite informatique, cloud computing et architecture logicielle. Les projets sont "
        "regulierement renouveles pour rester alignes avec les pratiques du marche et les "
        "technologies les plus recentes. Chaque mini-projet complet avec succes est ajoute au "
        "portfolio de l'apprenant, constituant une preuve tangible de ses competences."
    )

    # --- Section 14: Generateur de projet fil rouge ---
    add_heading(story, "14. Generateur de projet fil rouge", 1)
    add_body(story,
        "Le projet fil rouge est un element central du parcours pedagogique de TechPath Pro. "
        "Contrairement aux mini-projets, le projet fil rouge s'etend sur toute la duree d'un "
        "niveau ou d'un parcours complet (4 a 8 semaines). Il s'agit d'un projet realiste et "
        "ambitieux qui evolue au fil de l'apprentissage : chaque nouveau module apporte des "
        "fonctionnalites ou des ameliorations au projet, illustrant concretement l'application "
        "des concepts etudies. Par exemple, un projet fil rouge en developpement full-stack "
        "pourrait commencer par une simple page HTML statique et evoluer progressivement vers "
        "une application complete avec base de donnees, API, authentification, CI/CD et monitoring."
    )
    add_body(story,
        "Le generateur de projet fil rouge propose plusieurs scenarios de base adaptes a chaque "
        "parcours et niveau. Chaque scenario inclut une description initiale du projet, une "
        "roadmap d'evolution alignee sur le parcours pedagogique, des jalons de validation a "
        "chaque etape, et des criteres de qualite de plus en plus exigeants au fur et a mesure "
        "de la progression. L'apprenant peut choisir parmi plusieurs scenarios proposes ou "
        "personnaliser un scenario existant en fonction de ses interets professionnels."
    )
    add_body(story,
        "Le suivi du projet fil rouge est integre au tableau de bord de l'apprenant, avec une "
        "visualisation claire de l'avancement, des jalons atteints et des competences validees. "
        "Le systeme fournit un feedback continu sur la qualite du code, l'architecture, les "
        "pratiques DevOps et la couverture de tests. A la fin du parcours, le projet fil rouge "
        "constitue une piece maitresse du portfolio professionnel de l'apprenant, demontrant "
        "sa capacite a concevoir, developper et deployer un projet complet et de qualite "
        "professionnelle."
    )

    # --- Section 15: Generateur de projet final complet ---
    add_heading(story, "15. Generateur de projet final complet", 1)
    add_body(story,
        "Le projet final complet est l'evaluation sommative ultime du parcours TechPath Pro. "
        "Il s'agit d'un projet de grande envergure (2 a 4 semaines a temps plein) qui simule "
        "une mission client reelle dans toute sa complexite. L'apprenant recoit un cahier des "
        "charges professionnel, avec des exigences fonctionnelles et techniques detaillees, des "
        "contraintes de delai et de qualite, et des livrables precis. Le projet final doit etre "
        "realise en conditions proches de la realite : gestion du temps, prise de decision "
        "technique, documentation, tests, deploiement et presentation orale."
    )
    add_body(story,
        "Le generateur cree des scenarios de projet final qui couvrent differentes typologies "
        "de missions : developpement d'une application de gestion, mise en place d'une "
        "infrastructure cloud, creation d'un pipeline de donnees, audit de securite avec "
        "remediation, ou migration d'un systeme legacy vers une architecture moderne. Chaque "
        "scenario est concu pour tester l'ensemble des competences acquises durant le parcours, "
        "y compris les competences transversales comme la communication technique, la gestion "
        "de projet et la resolution de problemes complexes."
    )
    add_body(story,
        "L'evaluation du projet final est multi-criteres et realisee par un jury compose du "
        "systeme d'evaluation automatise et, pour les abonnements Enterprise, d'un formateur "
        "senior. Les criteres incluent la qualite fonctionnelle, la qualite technique du code, "
        "l'architecture, les pratiques DevOps, la couverture de tests, la documentation, la "
        "presentation orale et la capacite a repondre aux questions du jury. La reussite du "
        "projet final debloque la certification TechPath Pro, un gage de competences operationnelles "
        "reconnu par les entreprises partenaires."
    )

    # --- Section 16: Module coach mission client ---
    add_heading(story, "16. Module coach mission client", 1)
    add_body(story,
        "Le module Coach Mission Client est une innovation majeure de TechPath Pro qui prepare "
        "les apprenants aux realites concretes des missions en entreprise. Ce module simule des "
        "situations de mission reelles : prise de brief avec un client, comprehension des enjeux "
        "metier, proposition technique, gestion des interactions avec l'equipe projet, reporting "
        "et livraison. Le coach IA joue le role du client, du chef de projet et des parties "
        "prenantes, creant des scenarios realistes et immersifs qui forcent l'apprenant a "
        "developper ses competences relationnelles et organisationnelles en plus de ses competences "
        "techniques."
    )
    add_body(story,
        "Le module propose plusieurs niveaux de complexite. Au niveau debutant, les missions "
        "sont bien encadrees avec des specifications claires et un accompagnement important. "
        "Au niveau avance, les missions sont ambiguës, les specifications incompletes, les "
        "delais serrés et les interactions avec le client plus complexes. L'apprenant doit "
        "alors faire preuve d'initiative, poser les bonnes questions, gerer les priorites et "
        "naviguer dans l'incertitude, exactement comme dans la vie professionnelle reelle."
    )
    add_body(story,
        "Chaque session de coaching genere un rapport detaille qui evalue la performance de "
        "l'apprenant sur plusieurs axes : comprehension du besoin, qualite de la proposition "
        "technique, communication, gestion du temps, gestion des priorites et capacite a "
        "s'adapter aux changements. Ce rapport est integre au tableau de bord de l'apprenant "
        "et constitue un element cle de sa preparation professionnelle. Les entreprises peuvent "
        "egalement configurer des scenarios de coaching specifiques a leur secteur d'activite "
        "et a leurs pratiques internes."
    )

    # --- Section 17: Module preparation entretien ---
    add_heading(story, "17. Module preparation entretien", 1)
    add_body(story,
        "Le module de preparation aux entretiens techniques est concu pour maximiser les chances "
        "de succes des apprenants dans leurs recherches d'emploi ou de mission. Il propose trois "
        "types de preparation complementaires : les entretiens techniques classiques (questions "
        "de codage, problemes algorithmiques, system design), les entretiens comportementaux "
        "(methodologie STAR, questions situationnelles) et les mises en situation pratiques "
        "(live coding, code review, presentation technique). Chaque type de preparation est "
        "adapte au niveau et au domaine de l'apprenant."
    )
    add_body(story,
        "Le module integre un generateur de questions techniques qui couvre l'ensemble des "
        "technologies et des domaines proposes sur la plateforme. Les questions sont classees "
        "par difficulte et par categorie : fondamentaux, conception, optimisation, debugging et "
        "architecture. Le systeme simule des conditions d'entretien reelles avec un chronometre, "
        "des indices progressifs et un feedback detaille sur la reponse fournie. L'apprenant "
        "peut s'entrainer autant de fois qu'il le souhaite, avec des questions differentes a "
        "chaque session grace au generateur de variations."
    )
    add_body(story,
        "Pour les entretiens comportementaux, le module propose des scenarios bases sur des "
        "situations reelles rencontrees dans le secteur technologique : gestion de conflits, "
        "communication de decisions techniques difficiles, leadership en situation de crise, "
        "collaboration inter-equipes. L'apprenant enregistre ses reponses et le systeme fournit "
        "un feedback sur la structure, la clarte et la pertinence de sa communication. Les "
        "statistiques de preparation sont suivies et un score de preparation globale est calcule, "
        "donnant a l'apprenant une visibilite claire sur sa capacite a reussir un entretien."
    )

    # --- Section 18: Module d'evaluation ---
    add_heading(story, "18. Module d'evaluation", 1)
    add_body(story,
        "Le module d'evaluation de TechPath Pro implemente un systeme d'evaluation multi-format, "
        "continu et adaptatif qui mesure de maniere objective et quantifiable les competences "
        "reelles des apprenants. Le systeme combine evaluations formatives (durant l'apprentissage) "
        "et evaluations sommatives (a la fin d'un module ou d'un parcours). Les evaluations "
        "formatives incluent des quiz adaptatifs, des exercices pratiques auto-evalues, des "
        "peer reviews et des auto-evaluations guidees. Les evaluations sommatives comprennent "
        "des examens de synthese, des projets finals et des certifications."
    )
    add_body(story,
        "Le moteur d'evaluation utilise un modele de competences granulaire qui decompose chaque "
        "competence technique en sous-competences mesurables. Par exemple, la competence "
        "'Developpement API REST' est decomposee en conception de routes, gestion des erreurs, "
        "authentification, versioning, documentation et tests. Chaque sous-competence est evaluee "
        "independamment, permettant d'identifier avec precision les forces et les lacunes de "
        "l'apprenant. Le systeme maintient un graphe de competences qui visualise les relations "
        "entre les differentes sous-competences et leur progression au fil du temps."
    )
    add_body(story,
        "Les evaluations sont calibrees selon la taxonomie de Bloom pour garantir une couverture "
        "equilibree des niveaux cognitifs : memorisation, comprehension, application, analyse, "
        "synthese et evaluation. Le systeme genere automatiquement des rapports d'evaluation "
        "detailles qui incluent le score global, les scores par competence, les recommandations "
        "d'amelioration et une comparaison avec les benchmarks du marche. Ces rapports sont "
        "disponibles pour l'apprenant, le formateur et le manager, avec des niveaux de detail "
        "adaptes a chaque role."
    )

    # --- Section 19: Module de suivi ---
    add_heading(story, "19. Module de suivi", 1)
    add_body(story,
        "Le module de suivi offre une visibilite complete sur la progression des apprenants, "
        "aussi bien du point de vue individuel que collectif. Pour l'apprenant, le tableau de "
        "bord personnel affiche l'avancement dans le parcours, les competences validees, les "
        "scores d'evaluation, le temps d'apprentissage, les objectifs atteints et les points "
        "d'attention. Des visualisations graphiques permettent de comprendre en un coup d'oeil "
        "sa progression globale et d'identifier les domaines necessitant une attention particuliere."
    )
    add_body(story,
        "Pour le formateur, le module fournit une vue agregee de l'ensemble des apprenants suivis, "
        "avec des indicateurs d'engagement, de progression et de risque d'abandon. Le systeme "
        "genere des alertes automatiques lorsqu'un apprenant montre des signes de decrochage "
        "(baisse de connexion, exercices non realises, chute des scores). Le formateur peut "
        "intervenir proactivement en envoyant des messages d'encouragement personnalises, en "
        "ajustant le parcours ou en proposant un entretien individuel."
    )
    add_body(story,
        "Pour le manager en entreprise, le module offre un tableau de bord equipe avec des "
        "metriques cles : taux de completion des parcours, scores de certification, temps "
        "moyen d'apprentissage, competences collectives et lacunes identifiees. Le manager peut "
        "comparer les progres de son equipe aux benchmarks sectoriels, generer des rapports "
        "pour la direction et planifier les prochaines vagues de formation. Le module integre "
        "egalement un systeme de rapports periodiques automatises (hebdomadaire, mensuel, "
        "trimestriel) qui sont envoyes par email aux parties prenantes concernees."
    )

    # --- Section 20: Module entreprise / equipe ---
    add_heading(story, "20. Module entreprise / equipe", 1)
    add_body(story,
        "Le module Entreprise/Equipe est la brique fondamentale de l'offre B2B de TechPath Pro. "
        "Il permet aux entreprises de creer et de gerer des academies internes de formation "
        "technique, entierement personnalisees selon leurs besoins specifiques. Le module offre "
        "une interface d'administration dediee qui permet de gerer les utilisateurs, de creer "
        "des groupes d'apprenants, d'assigner des parcours et de suivre les progres en temps "
        "reel. Les entreprises peuvent personnaliser le contenu pedagogique pour l'adapter a "
        "leur stack technique, leurs normes internes et leurs processus specifiques."
    )
    add_body(story,
        "Le module integre un systeme de gestion des competences qui permet de definir des "
        "referentiels de competences par role, d'evaluer les competences actuelles des collaborateurs "
        "et d'identifier les ecarts entre le niveau actuel et le niveau cible. Sur cette base, "
        "le systeme genere automatiquement des plans de formation individuels et collectifs, "
        "avec des objectifs mesurables et des echeances claires. Les managers peuvent valider "
        "les plans de formation, suivre leur execution et mesurer le ROI de la formation."
    )
    add_body(story,
        "Les fonctionnalites avancees du module Entreprise incluent l'integration SSO (SAML, OIDC) "
        "pour une connexion transparente avec le systeme d'information de l'entreprise, "
        "l'integration avec les outils de gestion des talents (Workday, BambooHR, Lattice), "
        "la conformite RGPD avec un DPA (Data Processing Agreement) dedie, et la possibilite "
        "de deployer la plateforme en mode on-premise ou dans le cloud prive de l'entreprise. "
        "Le module supporte egalement le multi-tenant, permettant aux grandes organisations de "
        "gerer plusieurs filiales ou departements avec des configurations independantes."
    )

    # =========================================================================
    # PARTIE 4 - ARCHITECTURE
    # =========================================================================
    story.append(PageBreak())
    add_heading(story, "PARTIE 4 - ARCHITECTURE", 0)

    # --- Section 21: Architecture fonctionnelle ---
    add_heading(story, "21. Architecture fonctionnelle", 1)
    add_body(story,
        "L'architecture fonctionnelle de TechPath Pro est organisee en six couches principales "
        "qui communiquent entre elles de maniere asynchrone via un bus d'evenements. La couche "
        "de presentation regroupe l'interface utilisateur web, l'interface mobile et les API "
        "publiques. La couche de gestion des parcours orchestre les parcours d'apprentissage, "
        "les modules de contenu et les sequences pedagogiques. La couche de generation IA gere "
        "l'ensemble des generateurs (documents, exercices, projets) et le moteur de personnalisation. "
        "La couche d'evaluation pilote les evaluations formatives et sommatives. La couche de "
        "suivi et d'analyse collecte et traite les donnees d'apprentissage. Enfin, la couche "
        "entreprise gere les fonctionnalites B2B specifiques."
    )
    add_body(story,
        "Les flux de donnees entre les couches sont medies par un bus d'evenements (Apache Kafka) "
        "qui assure la decouplage, la resilience et la scalabilite du systeme. Les evenements "
        "principaux incluent : l'inscription d'un nouvel apprenant, le debut et la fin d'un module, "
        "la soumission d'un exercice, la validation d'un projet, la detection d'un signal de "
        "demotivation et la detection d'une mise a jour technologique. Chaque evenement est "
        "traite par des consumers dedies qui declenchent les actions appropriées : mise a jour "
        "du profil de competences, ajustement du parcours, notification a l'apprenant ou au "
        "manager, generation de rapports."
    )
    add_body(story,
        "L'architecture est concue selon les principes du Domain-Driven Design (DDD), avec des "
        "bounded contexts clairement definis pour chaque domaine fonctionnel. Les agregats "
        "principaux sont : Apprenant, Parcours, Module, Exercice, Projet, Evaluation et Entreprise. "
        "Chaque bounded context possede son propre modele de donnees, ses propres regles metier "
        "et sa propre base de donnees (pattern Database per Service), garantissant l'independance "
        "et l'evolubilite de chaque composant."
    )

    # Architecture components table
    add_spacer(story, 8)
    arch_headers = ["Couche", "Composants", "Technologies", "Responsabilite"]
    arch_rows = [
        ["Presentation", "Web App, Mobile, API Gateway",
         "Next.js 16, React Native, Kong",
         "Interface utilisateur, routing, authentification"],
        ["Gestion parcours", "Parcours Engine, Module Manager, Sequence Manager",
         "Node.js, PostgreSQL, Redis",
         "Orchestration des parcours et des modules"],
        ["Generation IA", "Doc Generator, Exercise Generator, Project Generator, Personalization Engine",
         "Python, LangChain, OpenAI GPT-4, ChromaDB",
         "Generation de contenu et personnalisation pedagogique"],
        ["Evaluation", "Assessment Engine, Competency Graph, Certification Manager",
         "Python, Neo4j, PostgreSQL",
         "Evaluations formatives, sommatives et certifications"],
        ["Suivi / Analyse", "Tracking Engine, Analytics Dashboard, Alert System",
         "Apache Kafka, ClickHouse, Grafana",
         "Suivi progression, analyse, alertes"],
        ["Entreprise", "Academy Manager, Competency Manager, SSO, Reporting",
         "Node.js, PostgreSQL, Keycloak",
         "Fonctionnalites B2B, academies internes"],
    ]
    story.append(make_table(arch_headers, arch_rows, [75, 115, 110, 151]))

    # --- Section 22: Architecture technique proposee ---
    add_heading(story, "22. Architecture technique proposee", 1)
    add_body(story,
        "L'architecture technique de TechPath Pro repose sur une approche microservices deployee "
        "sur une infrastructure cloud-native. Le cloud provider principal est AWS (Amazon Web "
        "Services), avec une architecture multi-region pour assurer la haute disponibilite. "
        "Les services sont deployes dans des conteneurs Docker orchestres par Kubernetes (EKS) "
        "avec un systeme d'auto-scaling qui ajuste les ressources en fonction de la charge. "
        "L'infrastructure est definie en code (Infrastructure as Code) avec Terraform, et les "
        "deploiements sont automatises via ArgoCD avec une strategie GitOps."
    )
    add_body(story,
        "Le backend est developpe principalement en Node.js (TypeScript) pour les services API "
        "et en Python pour les services d'IA et de traitement de donnees. La base de donnees "
        "principale est PostgreSQL (Amazon RDS) avec des read replicas pour distribuer la charge "
        "de lecture. Redis (Amazon ElastiCache) est utilise pour le caching, la gestion des "
        "sessions et les files d'attente de taches. Neo4j est utilise pour le graphe de competences "
        "et les relations entre entites pedagogiques. ClickHouse est utilise pour l'analytique "
        "et le stockage des evenements d'apprentissage."
    )
    add_body(story,
        "Le frontend est developpe en Next.js 16 avec React 19, TypeScript et Tailwind CSS 4. "
        "L'interface utilise les composants shadcn/ui pour garantir la coherence visuelle et "
        "l'accessibilite. L'etat global est gere avec Zustand et les requetes serveur avec "
        "React Query (TanStack Query). Les services d'IA s'appuient sur LangChain et les modeles "
        "GPT-4 et Claude pour la generation de contenu, avec un systeme de fallback entre providers "
        "pour assurer la resilience. Les embeddings vectoriels sont stockes dans ChromaDB pour "
        "la recherche semantique et la recommandation de contenu."
    )

    add_spacer(story, 8)
    tech_headers = ["Composant", "Technologie", "Version", "Role"]
    tech_rows = [
        ["Frontend", "Next.js + React", "16 / 19", "Interface utilisateur SSR/SSG"],
        ["UI Library", "shadcn/ui + Tailwind CSS", "4", "Composants UI et styling"],
        ["API Backend", "Node.js + TypeScript", "22 LTS", "Services API REST et GraphQL"],
        ["IA Backend", "Python + LangChain", "3.12 / 0.3", "Services de generation et personnalisation"],
        ["Base principale", "PostgreSQL", "16", "Stockage relationnel principal"],
        ["Cache/Sessions", "Redis", "7", "Cache, sessions, files d'attente"],
        ["Graphe competences", "Neo4j", "5", "Relations et graphe de competences"],
        ["Analytique", "ClickHouse", "24.1", "Stockage evenements et analytique"],
        ["Vecteurs", "ChromaDB", "0.5", "Embeddings et recherche semantique"],
        ["Bus evenements", "Apache Kafka", "3.7", "Communication asynchrone entre services"],
        ["Orchestration", "Kubernetes (EKS)", "1.29", "Orchestration de conteneurs"],
        ["CI/CD", "GitHub Actions + ArgoCD", "-", "Integration et deploiement continus"],
        ["IaC", "Terraform", "1.7", "Infrastructure as Code"],
        ["Monitoring", "Datadog + Grafana", "-", "Observabilite et monitoring"],
        ["CDN", "CloudFront", "-", "Distribution de contenu statique"],
        ["Auth", "Keycloak", "24", "Gestion des identites et SSO"],
    ]
    story.append(make_table(tech_headers, tech_rows, [90, 130, 55, 176]))

    # --- Section 23: Base de donnees conceptuelle ---
    add_heading(story, "23. Base de donnees conceptuelle", 1)
    add_body(story,
        "Le modele conceptuel de donnees de TechPath Pro est organise autour de sept entites "
        "principales et de leurs relations. L'entite Apprenant (Learner) stocke les informations "
        "de profil, les preferences d'apprentissage, le niveau actuel et l'historique de "
        "progression. L'entite Parcours (Path) represente un parcours d'apprentissage complet, "
        "avec ses objectifs, ses niveaux et ses prerequis. L'entite Module contient le contenu "
        "pedagogique, les exercices et les evaluations associes. L'entite Competence (Skill) "
        "represente une unite de competence mesurable, avec ses sous-competences et ses relations."
    )
    add_body(story,
        "L'entite Evaluation enregistre les resultats des evaluations formatives et sommatives, "
        "avec les scores detailles par competence. L'entite Projet contient les mini-projets, "
        "projets fil rouge et projets finals, avec leurs specifications et leurs livrables. "
        "L'entite Entreprise gere les organisations clientes, leurs academies internes et les "
        "equipes d'apprenants. Les relations entre ces entites sont riches et multiples : un "
        "Apprenant suit un ou plusieurs Parcours, un Parcours contient plusieurs Modules, un "
        "Module evalue plusieurs Competences, un Projet est lie a un Module et valide des "
        "Competences, une Entreprise contient des Equipes qui suivent des Parcours."
    )

    add_spacer(story, 8)
    db_headers = ["Entite", "Attributs principaux", "Relations sortantes", "Volume estime"]
    db_rows = [
        ["Apprenant", "id, email, nom, niveau, preferences, historique",
         "suit -> Parcours, passe -> Evaluation, realise -> Projet",
         "100K+ (an 1)"],
        ["Parcours", "id, titre, description, niveaux, prerequis, duree",
         "contient -> Module, cible -> Competence",
         "50+ parcours"],
        ["Module", "id, titre, contenu, exercices, niveau, ordre",
         "evalue -> Competence, genere -> Projet, appartient -> Parcours",
         "500+ modules"],
        ["Competence", "id, nom, description, sous-competences, niveau",
         "prerequis -> Competence, validee_par -> Evaluation",
         "2000+ competences"],
        ["Evaluation", "id, type, score, detail, date, apprenant_id",
         "mesure -> Competence, generee_par -> Module",
         "1M+ (an 1)"],
        ["Projet", "id, type, specifications, livrables, criteres",
         "valide -> Competence, appartient -> Module",
         "200+ templates"],
        ["Entreprise", "id, nom, secteur, academies, equipes, abonnement",
         "contient -> Equipe, customise -> Parcours",
         "500+ (an 1)"],
    ]
    story.append(make_table(db_headers, db_rows, [70, 140, 140, 101]))

    # =========================================================================
    # PARTIE 5 - STRUCTURE DES CONTENUS
    # =========================================================================
    story.append(PageBreak())
    add_heading(story, "PARTIE 5 - STRUCTURE DES CONTENUS", 0)

    # --- Section 24: Structure des contenus pedagogiques ---
    add_heading(story, "24. Structure des contenus pedagogiques", 1)
    add_body(story,
        "Les contenus pedagogiques de TechPath Pro suivent une structure rigoureuse a trois niveaux "
        "d'explication qui garantit l'accessibilite a tous les profils d'apprenants. Le Niveau 1 "
        "(Synthetique) offre un resume concis du concept en deux a trois phrases, destine aux "
        "apprenants qui maitrisent deja les bases et veulent aller a l'essentiel. Le Niveau 2 "
        "(Standard) fournit une explication complete avec des exemples concrets et des analogies, "
        "adaptee a la majorite des apprenants. Le Niveau 3 (Approfondi) propose une analyse "
        "detaillee avec les mecanismes sous-jacents, les cas limites et les references academiques, "
        "pour les apprenants souhaitant une comprehension exhaustive."
    )
    add_body(story,
        "Chaque module de contenu est structure selon un format standard qui inclut : un titre "
        "descriptif, des objectifs pedagogiques mesurables, des prerequis explicites, un contenu "
        "principal a trois niveaux, des exemples de code commentes, des exercices pratiques "
        "progressifs, des ressources complementaires et un resume de synthese. Le contenu est "
        "disponible en plusieurs formats : texte structure, video, audio et interactif. Les "
        "modules sont organises en sequences pedagogiques qui suivent une logique de progression "
        "cohérente, avec des transitions explicites entre les concepts."
    )
    add_body(story,
        "Le systeme de gestion du contenu integre un workflow de validation en trois etapes : "
        "creation par le formateur ou l'IA, revue par un expert metier, et publication apres "
        "validation. Chaque module possede un numero de version et un historique de modifications. "
        "Le contenu est indexe pour la recherche semantique, permettant aux apprenants de trouver "
        "rapidement les informations pertinentes. Les metadonnees associees a chaque module "
        "incluent le niveau de difficulte, les competences ciblees, le temps estime de completion "
        "et les tags thematiques."
    )

    add_spacer(story, 8)
    content_headers = ["Niveau d'explication", "Public cible", "Longueur", "Contenu type"]
    content_rows = [
        ["Niveau 1 - Synthetique", "Seniors, consultants, revision rapide",
         "2-3 phrases, 50-100 mots",
         "Resume concis, points cles, formules essentielles"],
        ["Niveau 2 - Standard", "Juniors, intermediaires, apprentissage principal",
         "10-15 paragraphes, 500-1000 mots",
         "Explication complete, exemples, analogies, diagrammes"],
        ["Niveau 3 - Approfondi", "Experts, recherche, comprehension approfondie",
         "20+ paragraphes, 2000+ mots",
         "Analyse detaillee, mecanismes internes, references, cas limites"],
    ]
    story.append(make_table(content_headers, content_rows, [95, 110, 100, 146]))

    # --- Section 25: Structure des parcours ---
    add_heading(story, "25. Structure des parcours", 1)
    add_body(story,
        "Les parcours TechPath Pro sont structures selon un systeme de progression en six niveaux "
        "(Niveau 0 a Niveau 5) qui couvre l'ensemble du spectre de competences, de l'initiation "
        "a l'expertise avancee. Le Niveau 0 (Decouverte) correspond a l'initiation aux concepts "
        "fondamentaux, avec un objectif de comprehension des bases et de la terminologie. Le "
        "Niveau 1 (Fondamentaux) couvre les competences de base necessaires pour travailler "
        "de maniere autonome sur des taches simples. Le Niveau 2 (Pratique) developpe la capacite "
        "a realiser des projets de complexite moderee en autonomie."
    )
    add_body(story,
        "Le Niveau 3 (Avance) forme a la conception et a la realisation de projets complexes, "
        "avec une maitrise des bonnes pratiques et des patterns avances. Le Niveau 4 (Expert) "
        "developpe la capacite a concevoir des architectures, a resoudre des problemes non "
        "standard et a encadrer des equipes techniques. Le Niveau 5 (Maitrise) represente "
        "le niveau le plus eleve, avec la capacite a innover, a definir des standards et a "
        "contribuer a l'evolution de la discipline. Chaque niveau possede des criteres de "
        "passage explicites et des evaluations de validation."
    )

    add_spacer(story, 8)
    level_headers = ["Niveau", "Nom", "Competence cible", "Duree estimee", "Livrable type"]
    level_rows = [
        ["0", "Decouverte", "Comprehension des concepts fondamentaux et terminologie",
         "1-2 semaines", "Quiz de validation, mini-projet guide"],
        ["1", "Fondamentaux", "Autonomie sur taches simples, maitrise des bases",
         "3-4 semaines", "Exercices pratiques, mini-projet autonome"],
        ["2", "Pratique", "Realisation de projets de complexite moderee",
         "4-6 semaines", "Projet fil rouge etape 1, evaluations formatives"],
        ["3", "Avance", "Conception et realisation de projets complexes",
         "6-8 semaines", "Projet fil rouge complet, code review"],
        ["4", "Expert", "Architecture, problem-solving avance, encadrement",
         "8-12 semaines", "Projet final complet, presentation au jury"],
        ["5", "Maitrise", "Innovation, standards, contribution a la discipline",
         "12+ semaines", "Recherche appliquee, mentorat, certification avancee"],
    ]
    story.append(make_table(level_headers, level_rows, [40, 75, 140, 80, 116]))

    # --- Section 26: Structure des documents de formation ---
    add_heading(story, "26. Structure des documents de formation", 1)
    add_body(story,
        "Chaque document de formation genere par TechPath Pro suit un template obligatoire a "
        "24 champs qui garantit la qualite, la completude et la coherence de l'ensemble des "
        "contenus pedagogiques de la plateforme. Ce template a ete elabore a partir de l'expertise "
        "pedagogique accumulee sur plus de trente ans et constitue un standard interne non negociable. "
        "Tout document qui ne satisfait pas aux 24 champs obligatoires est rejete par le systeme "
        "de validation automatique et doit etre complete avant publication."
    )
    add_body(story,
        "Les 24 champs obligatoires sont organises en cinq categories : Identification (titre, "
        "version, auteur, date de creation, date de revision), Objectifs (objectifs pedagogiques "
        "mesurables, competences ciblees, niveau attendu, prerequis), Contenu (plan de cours "
        "detaille, contenu principal, exemples de code, ressources complementaires), Pratique "
        "(exercices pratiques, mini-projet associe, projet fil rouge associe, criteres de "
        "reussite) et Evaluation (quiz formatifs, examen sommatif, grille d'evaluation, "
        "certification associee). Chaque champ possede des regles de validation specifiques "
        "qui sont appliquees automatiquement."
    )
    add_body(story,
        "Le systeme de template integre egalement des metadonnees avancees : tags thematiques, "
        "niveau de difficulte, temps estime de completion, languages de programmation concernes, "
        "outils requis et liens avec d'autres modules du parcours. Ces metadonnees alimentent "
        "le moteur de recherche et de recommandation, permettant aux apprenants de trouver "
        "rapidement le contenu pertinent et au systeme de personnalisation d'ajuster les "
        "parcours en temps reel. Le template est versionne et les modifications sont tracees "
        "pour assurer la maintenabilite a long terme."
    )

    add_spacer(story, 8)
    doc_headers = ["Categorie", "Champs obligatoires", "Validation"]
    doc_rows = [
        ["Identification", "titre, version, auteur, date_creation, date_revision",
         "Tous obligatoires, version au format semver, dates au format ISO"],
        ["Objectifs", "objectifs_pedagogiques, competences_ciblees, niveau_attendu, prerequis",
         "Objectifs mesurables (verbes Bloom), competences existantes dans le referentiel"],
        ["Contenu", "plan_cours, contenu_principal, exemples_code, ressources_complementaires",
         "Plan complet, contenu a 3 niveaux, exemples executables, min. 3 ressources"],
        ["Pratique", "exercices_pratiques, mini_projet, projet_fil_rouge, criteres_reussite",
         "Min. 3 exercices par module, projet executable, criteres quantifiables"],
        ["Evaluation", "quiz_formatifs, examen_sommatif, grille_evaluation, certification",
         "Min. 5 questions par quiz, examen couvrant tous les objectifs, grille detaillee"],
    ]
    story.append(make_table(doc_headers, doc_rows, [75, 190, 186]))

    # --- Section 27: Structure des projets tutores ---
    add_heading(story, "27. Structure des projets tutorés", 1)
    add_body(story,
        "Les projets tutorés de TechPath Pro sont repartis en trois categories distinctes, chacune "
        "avec un format, une duree et des objectifs specifiques. Les mini-projets (1 a 3 jours) "
        "valident des competences ponctuelles et sont integres a la fin de chaque module. Les "
        "projets fil rouge (4 a 8 semaines) sont des projets continus qui evoluent tout au long "
        "d'un niveau et integrent l'ensemble des competences acquises. Les projets finals complets "
        "(2 a 4 semaines) sont des evaluations sommatives qui simulent une mission client reelle "
        "dans toute sa complexite."
    )
    add_body(story,
        "Chaque type de projet suit une structure normalisee qui inclut : un cahier des charges "
        "professionnel avec des exigences fonctionnelles et techniques detaillees, une specification "
        "de l'environnement technique (stack, outils, contraintes), un jeu de donnees de depart, "
        "des criteres d'acceptation mesurables, une grille d'evaluation multi-criteres, et une "
        "solution de reference commentee pour les formateurs. Les projets sont generes avec des "
        "variations pour eviter la triche et favoriser l'apprentissage authentique."
    )
    add_body(story,
        "Le systeme de suivi des projets integre un environnement de developpement en bac a sable "
        "(base sur Gitpod et Docker) qui permet a l'apprenant de travailler dans un environnement "
        "pre-configure sans contrainte d'installation. Le code est versionne automatiquement dans "
        "un repository Git dedie, avec des commits attendus a chaque jalon du projet. Le systeme "
        "analyse le code en temps reel pour fournir un feedback sur la qualite (linting, tests, "
        "couverture de code, complexite cyclomatique) et des suggestions d'amelioration."
    )

    add_spacer(story, 8)
    proj_headers = ["Type de projet", "Duree", "Objectif", "Livrables", "Evaluation"]
    proj_rows = [
        ["Mini-projet", "1-3 jours",
         "Valider une competence ponctuelle",
         "Code fonctionnel, README, tests unitaires",
         "Auto-evaluation + review IA"],
        ["Projet fil rouge", "4-8 semaines",
         "Integrer les competences d'un niveau complet",
         "Application progressive, documentation, deploiement",
         "Evaluation continue + review formateur"],
        ["Projet final", "2-4 semaines",
         "Simuler une mission client reelle complete",
         "Cahier des charges, code, tests, deploiement, presentation",
         "Jury IA + formateur senior"],
    ]
    story.append(make_table(proj_headers, proj_rows, [75, 65, 105, 115, 91]))

    # --- Section 28: Structure du moteur de veille ---
    add_heading(story, "28. Structure du moteur de veille", 1)
    add_body(story,
        "Le moteur de veille technologique de TechPath Pro est concu comme un systeme de collecte, "
        "d'analyse et de diffusion automatise des informations technologiques pertinentes. "
        "L'architecture du moteur comprend quatre composants principaux : le collecteur de donnees "
        "(Data Collector), le processeur d'informations (Information Processor), le generateur "
        "d'alertes (Alert Generator) et l'interface de veille (Watch Dashboard). Le collecteur "
        "agregé des donnees provenant de plus de cent sources : blogs officiels (AWS, Google Cloud, "
        "Microsoft Azure), repositories GitHub, documentation technique, Stack Overflow, Hacker News, "
        "Reddit, LinkedIn et publications academiques."
    )
    add_body(story,
        "Le processeur d'informations utilise des modeles de langage pour filtrer le bruit, "
        "classifier les informations par technologie et par importance, et generer des resumees "
        "synthetiques. Il identifie les tendances emergentes en analysant les patterns de "
        "publication et d'engagement au fil du temps. Le systeme attribue un score de pertinence "
        "a chaque information en fonction du profil de l'apprenant, de son parcours en cours et "
        "de ses objectifs professionnels. Les informations les plus pertinentes sont mises en "
        "avant dans le tableau de bord de veille personnalise."
    )
    add_body(story,
        "Le generateur d'alertes cree des notifications personnalisees en temps reel pour les "
        "evenements critiques : nouvelles versions majeures, vulnerabilites de securite, "
        "deprecations annoncees, et tendances technologiques impactant le parcours de l'apprenant. "
        "Les alertes sont delivrees via les canaux configures par l'apprenant : email, Slack, "
        "notification in-app ou webhook. Le moteur de veille alimente egalement le systeme de "
        "mise a jour des contenus pedagogiques : lorsqu'une evolution technologique est detectee, "
        "le systeme cree automatiquement une tache de mise a jour du contenu concerne et notifie "
        "l'equipe editorial."
    )

    # --- Section 29: Structure du moteur de personnalisation ---
    add_heading(story, "29. Structure du moteur de personnalisation", 1)
    add_body(story,
        "Le moteur de personnalisation pedagogique de TechPath Pro est l'un des composants les "
        "plus sophistiques de la plateforme. Son architecture repose sur trois sous-systemes "
        "complementaires : le modele de l'apprenant (Learner Model), le moteur de decision "
        "pedagogique (Pedagogical Decision Engine) et le generateur d'adaptations (Adaptation "
        "Generator). Le modele de l'apprenant maintient une representation dynamique et multidimensionnelle "
        "de chaque apprenant, incluant son niveau de competence par domaine, ses preferences "
        "d'apprentissage, son historique d'interaction, ses patterns de navigation et ses "
        "indicateurs d'engagement."
    )
    add_body(story,
        "Le modele de l'apprenant est mis a jour en temps reel a chaque interaction avec la "
        "plateforme. Il utilise un systeme de scoring bayesien qui combine les observations "
        "directes (resultats aux exercices, temps passe) avec des inférences (competences "
        "probablement acquises basees sur les competences voisines dans le graphe). Le modele "
        "est calibre regulierement a l'aide d'evaluations formatives qui servent de points "
        "de verification. La confiance dans chaque estimation est quantifiee, permettant au "
        "systeme de savoir quand il a besoin de plus d'informations pour prendre une decision."
    )
    add_body(story,
        "Le moteur de decision pedagogique utilise le modele de l'apprenant pour determiner "
        "la meilleure action pedagogique a chaque point de decision : quel module proposer "
        "ensuite, quel niveau d'explication afficher, quel exercice generer, et quand proposer "
        "une revision ou un approfondissement. Les decisions sont prises selon une politique "
        "optimisee par apprentissage par renforcement, entrainee sur les donnees historiques "
        "d'apprentissage. Le generateur d'adaptations traduit les decisions en actions concretes : "
        "ajustement du contenu affiche, generation d'exercices personnalises, modification du "
        "rythme de progression et declenchement de notifications."
    )

    # --- Section 30: Structure du moteur d'evaluation ---
    add_heading(story, "30. Structure du moteur d'evaluation", 1)
    add_body(story,
        "Le moteur d'evaluation de TechPath Pro implemente un systeme d'evaluation multi-couches "
        "qui combine evaluations automatisees et evaluations humaines pour garantir une mesure "
        "precise et fiable des competences. L'architecture du moteur comprend quatre composants "
        "principaux : le generateur d'evaluations (Assessment Generator), le moteur de notation "
        "(Scoring Engine), le graphe de competences (Competency Graph) et le systeme de "
        "certification (Certification System). Le generateur d'evaluations cree des evaluations "
        "adaptees au niveau et au parcours de l'apprenant, en utilisant des templates parametrables "
        "et des algorithmes de generation de variations."
    )
    add_body(story,
        "Le moteur de notation analyse les reponses de l'apprenant selon plusieurs dimensions : "
        "correctness (la reponse est-elle correcte?), completude (tous les aspects de la question "
        "sont-ils traites?), qualite (la solution est-elle elegante et maintenable?) et efficience "
        "(la solution est-elle optimisee en termes de complexite et de performances?). Pour les "
        "evaluations de code, le moteur execute les solutions dans un environnement isole et "
        "compare les resultats aux cas de test de reference. Pour les evaluations de conception, "
        "il utilise des criteres structurels et des patterns de reference pour evaluer la qualite "
        "de l'architecture proposee."
    )
    add_body(story,
        "Le graphe de competences est le coeur du systeme d'evaluation. Il represente les "
        "relations entre les differentes competences (prerequis, corequisites, competences "
        "transversales) et maintient l'etat de validation de chaque competence pour chaque "
        "apprenant. Le graphe est implemente dans Neo4j, ce qui permet des requetes complexes "
        "sur les chemins de competences et les dependances. Le systeme de certification utilise "
        "le graphe de competences pour determiner si un apprenant satisfait aux criteres de "
        "certification, qui sont definis en termes de competences validees, de scores minimums "
        "et de projets realises."
    )

    # =========================================================================
    # PARTIE 6 - STRATEGIE PRODUIT
    # =========================================================================
    story.append(PageBreak())
    add_heading(story, "PARTIE 6 - STRATEGIE PRODUIT", 0)

    # --- Section 31: Modele economique ---
    add_heading(story, "31. Modele economique", 1)
    add_body(story,
        "Le modele economique de TechPath Pro repose sur un systeme freemium a trois niveaux "
        "d'abonnement, concu pour maximiser l'acquisition tout en generant des revenus recurrents "
        "significatifs. Le niveau Starter est gratuit et offre un acces limite a la plateforme, "
        "permettant aux utilisateurs de decouvrir la valeur de l'offre avant de s'engager. Le "
        "niveau Pro est destine aux apprenants individuels qui souhaitent acceder a l'ensemble "
        "des parcours et des fonctionnalites de personnalisation. Le niveau Enterprise est "
        "destine aux entreprises et aux organismes de formation qui ont besoin de fonctionnalites "
        "de gestion, de personnalisation avancee et de support dedie."
    )

    add_spacer(story, 8)
    pricing_headers = ["Feature", "Starter (Gratuit)", "Pro (49 EUR/mois)", "Enterprise (sur devis)"]
    pricing_rows = [
        ["Parcours d'apprentissage", "1 parcours (niveau 0-1)", "Tous les parcours (niveau 0-5)",
         "Tous les parcours + parcours personnalises"],
        ["Exercices pratiques", "10 exercices/mois", "Illimite", "Illimite + exercices custom"],
        ["Mini-projets", "1 par mois", "Illimite", "Illimite + projets custom"],
        ["Projet fil rouge", "Non", "1 actif", "Illimite"],
        ["Projet final", "Non", "Oui", "Oui + jury formateur"],
        ["Moteur de personnalisation", "Basique", "Avance", "Avance + regles metier"],
        ["Veille technologique", "Resume hebdo", "Temps reel", "Temps reel + rapports custom"],
        ["Preparation entretien", "Non", "5 sessions/mois", "Illimite + coaching IA avance"],
        ["Coach mission client", "Non", "Oui", "Oui + scenarios custom"],
        ["Certification", "Non", "Oui", "Oui + certification entreprise"],
        ["Support", "Communaute", "Email (48h)", "Dedie (4h) + Slack"],
        ["SSO / Integration", "Non", "Non", "SAML, OIDC, API, Webhooks"],
        ["Rapports entreprise", "Non", "Non", "Complets + sur mesure"],
    ]
    story.append(make_table(pricing_headers, pricing_rows, [105, 100, 123, 123]))

    add_spacer(story, 8)
    add_body(story,
        "Les projections financieres tablent sur une conversion de 5 a 8% des utilisateurs "
        "Starter vers le niveau Pro, et de 2 a 3% des utilisateurs Pro vers le niveau Enterprise. "
        "Le revenu moyen par utilisateur (ARPU) est estime a 55 EUR/mois pour le niveau Pro et "
        "a 250 EUR/mois par utilisateur pour le niveau Enterprise. L'objectif est d'atteindre "
        "10 000 utilisateurs actifs (dont 1 000 payants) a la fin de la premiere annee, "
        "generant un ARR (Annual Recurring Revenue) de 660 000 EUR. La strategie de croissance "
        "s'appuie sur le marketing de contenu, le bouche-a-oreille, les partenariats avec les "
        "ecoles et les entreprises, et un programme d'affiliation genereux."
    )

    # --- Section 32: Version MVP ---
    add_heading(story, "32. Version MVP", 1)
    add_body(story,
        "La version MVP (Minimum Viable Product) de TechPath Pro est concue pour valider les "
        "hypotheses fondamentales du produit avec un investissement minimal en temps et en ressources. "
        "Le MVP se concentre sur le parcours individuel (B2C) et inclut uniquement les fonctionnalites "
        "strictement necessaires pour demontrer la valeur de la plateforme. La duree de developpement "
        "estimee du MVP est de 8 a 10 semaines, avec une equipe de 4 developpeurs, 1 designer "
        "et 1 product manager."
    )
    add_body(story,
        "Le MVP inclut les fonctionnalites suivantes : inscription et onboarding basique, un "
        "parcours complet sur une technologie (par exemple, Developpement Web Full-Stack avec "
        "React et Node.js), le moteur de personnalisation dans sa version de base, le generateur "
        "d'exercices avec un nombre limite de types d'exercices, le generateur de mini-projets, "
        "un projet fil rouge pour le parcours selectionne, le module d'evaluation basique, le "
        "tableau de bord de suivi individuel, et le systeme de paiement Stripe integre. "
        "Le MVP ne comprend pas : le module entreprise, la veille technologique, le coach "
        "mission client, la preparation entretien, le projet final complet et les certifications."
    )
    add_body(story,
        "Les metriques de succes du MVP sont : 500 utilisateurs inscrits dans les 2 premiers "
        "mois, un taux de completion du parcours superieur a 30%, un NPS (Net Promoter Score) "
        "superieur a 40, et un taux de conversion Starter vers Pro superieur a 5%. Ces metriques "
        "valideront les hypotheses de valeur, d'engagement et de monetisation. En cas de non-atteinte "
        "des objectifs, l'equipe iterera sur le produit avant de lancer la V1."
    )

    # --- Section 33: Version V1 ---
    add_heading(story, "33. Version V1", 1)
    add_body(story,
        "La version V1 de TechPath Pro represente le produit complet, pret pour une mise sur "
        "le marche a grande echelle. Elle inclut l'ensemble des fonctionnalites decrites dans ce "
        "document, avec une couverture etendue des technologies et des domaines. Le developpement "
        "de la V1 s'etend sur 6 mois apres le lancement du MVP, avec des iterations bi-hebdomadaires "
        "et des releases regulieres. L'equipe est elargie a 8 developpeurs, 2 designers, 2 "
        "formateurs experts et 1 product manager."
    )
    add_body(story,
        "La V1 ajoute au MVP les fonctionnalites suivantes : module d'onboarding intelligent "
        "avec questionnaire adaptatif, moteur de personnalisation avance avec detection de "
        "demotivation, module de veille technologique complet, module de parcours guidés avec "
        "5+ parcours complets, generateur de documents de formation avec template 24 champs, "
        "generateur d'exercices avec tous les types d'exercices, generateur de projets fil rouge, "
        "generateur de projet final complet, module coach mission client, module preparation "
        "entretien, module d'evaluation avance avec graphe de competences, module de suivi "
        "complet avec rapports, et module entreprise/equipe avec SSO."
    )
    add_body(story,
        "Les metriques de succes de la V1 sont : 5 000 utilisateurs actifs dont 500 payants, "
        "5+ parcours complets couvrant les technologies les plus demandeues, un taux de completion "
        "des parcours superieur a 50%, un NPS superieur a 50, un ARR de 330 000 EUR et un taux "
        "de churn mensuel inferieur a 5%. La V1 doit egalement valider la viabilite du modele "
        "B2B avec au moins 10 entreprises clientes."
    )

    # --- Section 34: Roadmap ---
    add_heading(story, "34. Roadmap 3 mois / 6 mois / 12 mois", 1)
    add_body(story,
        "La roadmap produit de TechPath Pro est organisee en trois horizons temporels qui "
        "correspondent aux phases critiques de developpement et de croissance de la plateforme. "
        "Chaque horizon possede des objectifs strategiques clairs, des livrables definis et "
        "des metriques de succes mesurables. La roadmap est concue pour etre realiste et "
        "ambitieuse, en tenant compte des contraintes de ressources et des risques identifies."
    )

    add_spacer(story, 8)
    roadmap_headers = ["Horizon", "Objectif strategique", "Livrables cles", "Metriques cibles"]
    roadmap_rows = [
        ["3 mois (MVP)",
         "Validation des hypotheses produit et marche",
         "MVP fonctionnel, 1 parcours complet, onboarding, paiement",
         "500 inscrits, 5% conversion, NPS > 40"],
        ["6 mois (V1 partielle)",
         "Expansion des fonctionnalites et du contenu",
         "5 parcours, veille techno, coach mission, prep entretien",
         "2000 inscrits, 200 payants, NPS > 45"],
        ["12 mois (V1 complete)",
         "Scale et monétisation B2B",
         "Module entreprise, certifications, 10+ parcours, API publique",
         "10K inscrits, 1K payants, 10 entreprises, ARR 660K EUR"],
    ]
    story.append(make_table(roadmap_headers, roadmap_rows, [65, 120, 135, 131]))

    add_spacer(story, 8)
    add_body(story,
        "La roadmap detaillee par mois est la suivante. Mois 1-2 : developpement du MVP avec "
        "le parcours Developpement Web Full-Stack. Mois 3 : lancement du MVP en beta privee, "
        "collecte des retours utilisateurs. Mois 4 : iteration sur le MVP, ajout du moteur de "
        "personnalisation avance. Mois 5-6 : developpement de 4 parcours supplementaires "
        "(DevOps, Data Engineering, Cloud AWS, Python avance). Mois 7 : lancement du module "
        "de veille technologique et du coach mission client. Mois 8-9 : developpement du module "
        "entreprise avec SSO et rapports. Mois 10 : lancement des certifications et de l'API "
        "publique. Mois 11-12 : optimisation des performances, securite renforcee, et preparation "
        "du scale."
    )

    # --- Section 35: KPI produit ---
    add_heading(story, "35. KPI produit", 1)
    add_body(story,
        "Les indicateurs cles de performance (KPI) de TechPath Pro sont organises en cinq "
        "categories qui couvrent l'ensemble du cycle de vie produit : acquisition, engagement, "
        "completion, satisfaction et revenus. Chaque KPI possede une definition precise, une "
        "methode de calcul standardisee et un objectif quantifie par horizon temporel. Les KPI "
        "sont suivis en temps reel dans un tableau de bord dedie et font l'objet d'une revue "
        "hebdomadaire par l'equipe produit."
    )

    add_spacer(story, 8)
    kpi_headers = ["Categorie", "KPI", "Definition", "Objectif an 1"]
    kpi_rows = [
        ["Acquisition", "Nouveaux inscrits/mois", "Nombre de nouveaux comptes crees par mois",
         "500/mois (moyenne an 1)"],
        ["Acquisition", "Taux de conversion inscription", "% visiteurs qui s'inscrivent",
         "8%"],
        ["Acquisition", "Cout d'acquisition (CAC)", "Cout marketing par nouvel utilisateur payant",
         "< 50 EUR"],
        ["Engagement", "DAU/MAU ratio", "Ratio utilisateurs actifs quotidiens/mensuels",
         "> 0.25"],
        ["Engagement", "Sessions/semaine", "Nombre moyen de sessions par utilisateur par semaine",
         "> 3"],
        ["Engagement", "Temps/session", "Duree moyenne d'une session d'apprentissage",
         "> 30 min"],
        ["Completion", "Taux de completion module", "% modules commenced et termines",
         "> 60%"],
        ["Completion", "Taux de completion parcours", "% parcours commenced et termines",
         "> 40%"],
        ["Completion", "Taux de certification", "% apprenants Pro certifies",
         "> 25%"],
        ["Satisfaction", "NPS (Net Promoter Score)", "Score de recommandation net",
         "> 50"],
        ["Satisfaction", "CSAT evaluation module", "Note moyenne de satisfaction par module",
         "> 4.2/5"],
        ["Satisfaction", "Taux de support tickets", "Nombre de tickets pour 1000 utilisateurs",
         "< 15"],
        ["Revenus", "MRR (Monthly Recurring Revenue)", "Revenus recurrents mensuels",
         "55K EUR (fin an 1)"],
        ["Revenus", "ARPU", "Revenu moyen par utilisateur payant",
         "> 55 EUR/mois"],
        ["Revenus", "Taux de churn mensuel", "% abonnements resilies par mois",
         "< 5%"],
    ]
    story.append(make_table(kpi_headers, kpi_rows, [65, 95, 160, 131]))

    # --- Section 36: Risques produit ---
    add_heading(story, "36. Risques produit", 1)
    add_body(story,
        "L'analyse des risques produit de TechPath Pro a identifie six risques principaux qui "
        "pourraient compromettre le succes de la plateforme. Chaque risque est evalue en termes "
        "de probabilite d'occurrence et d'impact potentiel, et des strategies d'attenuation "
        "specifiques sont definies pour chacun. Le risque le plus critique est celui de la qualite "
        "du contenu genere par l'IA. Les modeles de langage peuvent produire des erreurs factuelles, "
        "des explications incorrectes ou des exemples de code non fonctionnels. Pour atténuer ce "
        "risque, le systeme integre un processus de validation humaine obligatoire pour tout contenu "
        "publie, un systeme de signalement par les apprenants, et des tests automatises du code genere."
    )
    add_body(story,
        "Le deuxieme risque majeur concerne les hallucinations de l'IA dans les evaluations et "
        "le coaching. Un feedback incorrect ou une evaluation erronee pourrait non seulement "
        "compromettre l'apprentissage mais aussi eroder la confiance des apprenants dans la "
        "plateforme. La strategie d'attenuation inclut un systeme de double validation (IA + "
        "humain) pour les evaluations sommatives, une detection automatique des reponses "
        "incoherentes, et un mecanisme d'appel permettant aux apprenants de contester une evaluation."
    )
    add_body(story,
        "Les autres risques identifies incluent : la concurrence de plateformes etablies (Coursera, "
        "Pluralsight) qui pourraient lancer des fonctionnalites similaires, le churn eleve "
        "caracteristique du secteur EdTech, la dependance aux providers d'IA (OpenAI, Anthropic) "
        "pour les fonctionnalites cles, et la difficulte de recruter des experts metier pour "
        "valider le contenu. Pour chaque risque, un plan de contingence est defini avec des "
        "actions specifiques et des seuils de declenchement."
    )

    add_spacer(story, 8)
    risk_headers = ["Risque", "Probabilite", "Impact", "Strategie d'attenuation"]
    risk_rows = [
        ["Qualite contenu IA", "Elevee", "Critique",
         "Validation humaine obligatoire, signalement utilisateur, tests automatises"],
        ["Hallucinations evaluation", "Moyenne", "Critique",
         "Double validation IA+humain, detection incoherences, mecanisme d'appel"],
        ["Concurerence plateformes", "Elevee", "Modere",
         "Differentiation forte, execution rapide, lock-in par la communaute"],
        ["Churn eleve", "Elevee", "Eleve",
         "Engagement proactif, personnalisation, gamification, prix competitif"],
        ["Dependance providers IA", "Moyenne", "Eleve",
         "Architecture multi-provider, modeles open-source en fallback"],
        ["Recrutement experts", "Moyenne", "Modere",
         "Partenariats academiques, programme d'ambassadeurs, retribution"],
    ]
    story.append(make_table(risk_headers, risk_rows, [95, 60, 55, 241]))

    # --- Section 37: Differentiation marche ---
    add_heading(story, "37. Differentiation marche", 1)
    add_body(story,
        "La differentiation de TechPath Pro par rapport aux acteurs existants du marche EdTech "
        "repose sur trois axes fondamentaux : le parcours guide de bout en bout (vs catalogue de "
        "cours isoles), la personnalisation pedagogique profonde (vs contenu statique) et la "
        "preparation operationnelle complete (vs formation purement theorique). Ces trois axes "
        "creent une proposition de valeur suffisamment distincte pour justifier un positionnement "
        "premium et un ARPU significativement superieur a celui des plateformes generalistes."
    )

    add_spacer(story, 8)
    diff_headers = ["Critere", "TechPath Pro", "Coursera/edX", "Pluralsight", "Udemy", "LeetCode"]
    diff_rows = [
        ["Parcours guide", "Complet (0 a expert)", "Partiel (certifications)", "Par skills", "Non", "Non"],
        ["Personnalisation IA", "Temps reel, 3 niveaux", "Basique", "Basique", "Non", "Non"],
        ["Projets pratiques", "3 types (mini, fil rouge, final)", "Limites", "Labs", "Variables", "Exercices code"],
        ["Coach mission client", "Oui (IA)", "Non", "Non", "Non", "Non"],
        ["Prep entretien", "Complet", "Non", "Non", "Non", "Oui (algo)"],
        ["Veille technologique", "Integree", "Non", "Partielle", "Non", "Non"],
        ["Certification", "Operationnelle", "Academique", "Skills", "Non", "Non"],
        ["Modele B2B", "Academie interne", "Coursera for Business", "Plans equipe", "Business", "Non"],
        ["Prix", "49 EUR/mois", "49 USD/mois", "45 USD/mois", "Payant/cours", "35 USD/mois"],
    ]
    cw = [80, 82, 72, 72, 62, 62]
    story.append(make_table(diff_headers, diff_rows, cw))

    add_spacer(story, 8)
    add_body(story,
        "L'avantage concurrentiel le plus significatif de TechPath Pro reside dans le Coach Mission "
        "Client et la preparation operationnelle complete. Aucune plateforme concurrente ne propose "
        "de simulation de mission client en conditions reelles, et cette fonctionnalite repond "
        "a un besoin exprime avec force par les entreprises et les apprenants. De plus, la "
        "personnalisation pedagogique a trois niveaux d'explication est une innovation qui permet "
        "de servir simultanement des profils de niveaux tres differents, un point faible majeur "
        "des plateformes existantes qui proposent un contenu unique pour tous les niveaux."
    )

    # --- Section 38: Fonctionnalites premium ---
    add_heading(story, "38. Fonctionnalites premium", 1)
    add_body(story,
        "Les fonctionnalites premium de TechPath Pro constituent la valeur ajoutee qui justifie "
        "le positionnement premium de la plateforme et genere la majorite des revenus. Ces "
        "fonctionnalites sont reservees aux abonnements Pro et Enterprise et sont concues pour "
        "offrir une experience d'apprentissage nettement superieure a celle des solutions gratuites "
        "ou basiques du marche. Le Mentat IA est un mentor intelligent disponible 24h/24 qui "
        "repond aux questions de l'apprenant, fournit des explications personnalisees et guide "
        "la resolution de problemes techniques. Il utilise le contexte du parcours en cours et "
        "l'historique de l'apprenant pour fournir des reponses ultra-pertinentes."
    )
    add_body(story,
        "Le Simulateur de Mission est une evolution du Coach Mission Client qui propose des "
        "simulations encore plus realistes et immersives. Il genere des scenarios de mission "
        "complets avec des interactions multi-acteurs (client, chef de projet, equipes techniques), "
        "des evenements imprevus (changement de specifications, urgence de production, conflit "
        "d'equipe) et des contraintes de temps et de budget. L'Academie Entreprise permet aux "
        "organisations de creer leur propre portail de formation avec une identite visuelle "
        "personnalisee, des parcours sur-mesure et une gestion complete des apprenants."
    )
    add_body(story,
        "Les autres fonctionnalites premium incluent : le Portfolio Intelligent qui compile "
        "automatiquement les projets realises, les certifications obtenues et les competences "
        "validees dans un portfolio professionnel partageable ; le Generateur de CV Technique "
        "qui cree des CV optimises pour le secteur technologique a partir du profil de competences ; "
        "le Matching d'Emploi qui connecte les apprenants certifies avec les entreprises partenaires "
        "en fonction de leurs competences et de leurs preferences ; et le Laboratoire Cloud qui "
        "offre un acces a des environnements cloud reels (AWS, Azure, GCP) pour des exercices "
        "et des projets pratiques en conditions de production."
    )

    add_spacer(story, 8)
    premium_headers = ["Fonctionnalite", "Niveau", "Description", "Valeur"]
    premium_rows = [
        ["Mentat IA", "Pro+", "Mentor IA 24/7 avec contexte parcours et historique",
         "Reduction du temps de deblocage de 80%"],
        ["Simulateur de Mission", "Pro+", "Simulations multi-acteurs avec evenements imprevus",
         "Preparation operationnelle veritable"],
        ["Academie Entreprise", "Enterprise", "Portail de formation brandable avec gestion complete",
         "Formation internalisee et sur-mesure"],
        ["Portfolio Intelligent", "Pro+", "Compilation automatique projets, certs, competences",
         "Preuve tangible de competences pour les recruteurs"],
        ["Generateur CV Technique", "Pro+", "CV technique optimise depuis profil competences",
         "Gain de temps et CV toujours a jour"],
        ["Matching d'Emploi", "Pro+", "Connexion avec entreprises partenaires selon competences",
         "Acces direct aux opportunites pertinentes"],
        ["Laboratoire Cloud", "Enterprise", "Acces environnements AWS, Azure, GCP reels",
         "Pratique en conditions de production reelles"],
    ]
    story.append(make_table(premium_headers, premium_rows, [90, 55, 170, 136]))

    # =========================================================================
    # PARTIE 7 - CAS D'USAGE
    # =========================================================================
    story.append(PageBreak())
    add_heading(story, "PARTIE 7 - CAS D'USAGE", 0)

    # --- Section 39: Cas d'usage B2C ---
    add_heading(story, "39. Cas d'usage B2C", 1)
    add_body(story,
        "Le cas d'usage B2C s'adresse aux apprenants individuels qui souhaitent acquerir ou "
        "perfectionner des competences techniques pour leur propre developpement professionnel. "
        "Le scenario principal est celui d'une personne en reconversion professionnelle : apres "
        "avoir travaille dans un domaine non-technique, elle souhaite devenir developpeur, "
        "data engineer ou specialistes DevOps. TechPath Pro l'accompagne de zero jusqu'a sa "
        "premiere embauche, avec un parcours structure qui inclut la formation, les projets "
        "pratiques, la preparation aux entretiens et le coaching mission."
    )
    add_body(story,
        "Un deuxieme scenario B2C concerne le developpeur junior qui souhaite accelerer sa "
        "carriere. Apres un ou deux ans d'experience, il realise que sa formation initiale "
        "etait trop theorique et qu'il lui manque des competences pratiques pour postuler a "
        "des postes plus seniors. TechPath Pro lui propose un parcours personnalise qui evalue "
        "ses lacunes, les comble avec des exercices pratiques et des projets reels, et le "
        "prepare aux entretiens techniques de niveau intermediaire. Le gain de temps est "
        "considerable : la ou un autodidacte mettrait 12 a 18 mois a progresser seul, "
        "TechPath Pro vise un objectif de 4 a 6 mois."
    )
    add_body(story,
        "Le troisieme scenario B2C concerne le consultant freelance qui doit maintenir et "
        "elargir son spectre de competences pour rester competitif sur le marche. Il a besoin "
        "d'une formation flexible, modulaire et certifiante qui s'adapte a ses missions en cours. "
        "TechPath Pro lui offre un acces just-in-time a des modules specifiques, des certifications "
        "valorisables aupres de ses clients, et un portfolio intelligent qui met en valeur ses "
        "competences les plus recentes. Le freelance beneficie egalement de la veille technologique "
        "pour anticiper les tendances et se positionner sur les nouvelles technologies demandeuses."
    )

    # --- Section 40: Cas d'usage B2B ---
    add_heading(story, "40. Cas d'usage B2B", 1)
    add_body(story,
        "Le cas d'usage B2B s'adresse aux organismes de formation et aux societes de conseil "
        "qui souhaitent enrichir leur offre de formation technique avec la plateforme TechPath Pro. "
        "Pour un organisme de formation, TechPath Pro represente une solution cles en main "
        "pour digitaliser et personnaliser ses formations, sans avoir a developper une plateforme "
        "interne couteuse. L'organisme peut creer des parcours personnalises pour ses clients, "
        "integrer ses propres contenus et beneficier du moteur de personnalisation et d'evaluation "
        "de TechPath Pro."
    )
    add_body(story,
        "Pour une societe de conseil, le cas d'usage est different mais tout aussi strategique. "
        "La capacite a monter rapidement en competences les consultants sur de nouvelles technologies "
        "est un avantage competitif majeur. TechPath Pro permet au cabinet de conseil de reduire "
        "le temps de montee en competences de ses consultants de 50% en moyenne, grace au "
        "parcours personnalise et au coaching mission. Le module de veille technologique permet "
        "egalement d'anticiper les demandes des clients et de former les consultants en amont "
        "sur les technologies emergentes."
    )
    add_body(story,
        "Le modele economique B2B repose sur des licences annuelles par utilisateur, avec des "
        "remises volumiques et des options de personnalisation avancees. Les partenaires B2B "
        "beneficient d'un accompagnement dedie pour l'integration de TechPath Pro dans leur "
        "ecosysteme existant (SSO, LMS, SI RH), d'un support prioritaire et d'un acces anticipe "
        "aux nouvelles fonctionnalites. Le programme de partenariat inclut egalement un partage "
        "de revenus sur les formations co-creees et un systeme de co-branding pour les certifications."
    )

    # --- Section 41: Cas d'usage entreprise ---
    add_heading(story, "41. Cas d'usage entreprise", 1)
    add_body(story,
        "Le cas d'usage entreprise s'adresse aux directions techniques et aux RH qui souhaitent "
        "internaliser et industrialiser la formation technique de leurs equipes. Le scenario "
        "principal est celui d'une DSI ou d'un CTO qui fait face a un deficit de competences "
        "sur une technologie critique (par exemple, la migration vers le cloud, l'adoption de "
        "Kubernetes ou la mise en place d'un pipeline CI/CD). Plutot que de recruter des "
        "consultants externes couteux ou d'envoyer ses equipes en formation presentielelle "
        "peu efficace, il utilise TechPath Pro pour monter en competences son equipe de maniere "
        "structuree, mesurable et durable."
    )
    add_body(story,
        "Le module Entreprise de TechPath Pro offre un tableau de bord de gestion qui permet "
        "au manager de definir des referentiels de competences par role, d'evaluer les competences "
        "actuelles de l'equipe, d'identifier les ecarts et de generer automatiquement des plans "
        "de formation individuels. Le manager peut assigner des parcours, definir des objectifs "
        "et des echeances, et suivre en temps reel la progression de chaque collaborateur. "
        "Les rapports automatises (hebdomadaires, mensuels) fournissent une visibilite complete "
        "sur l'etat de la montee en competences et le ROI de la formation."
    )
    add_body(story,
        "Un deuxieme scenario entreprise concerne l'onboarding technique des nouveaux embauches. "
        "Plutot que de dependre du mentorat informel (qui est souvent insuffisant et chronophage), "
        "l'entreprise utilise TechPath Pro pour offrir un parcours d'onboarding technique structure "
        "et personnalise. Le nouvel embauche suit un parcours adapte a son niveau et a son role, "
        "avec une montee en competences progressive et mesurable. Le manager peut suivre la "
        "progression et intervenir si necessaire, garantissant que le nouvel embauche devient "
        "operationnel dans les meilleurs delais."
    )

    # --- Section 42: Cas d'usage academie interne ---
    add_heading(story, "42. Cas d'usage academie interne", 1)
    add_body(story,
        "Le cas d'usage academie interne est la declinaison la plus avancee de l'offre entreprise. "
        "Il s'adresse aux grandes organisations qui souhaitent creer leur propre portail de formation "
        "technique, entierement personnalise et integre a leur ecosysteme. L'academie interne "
        "est deployee en mode white-label avec l'identite visuelle de l'entreprise, un domaine "
        "personnalise et une integration complete avec les outils existants (SSO, LMS, SI RH, "
        "outils de communication interne)."
    )
    add_body(story,
        "L'academie interne permet a l'entreprise de creer des parcours de formation specifiques "
        "qui integrent sa stack technique, ses normes internes, ses processus de deploiement et "
        "ses bonnes pratiques maison. Les formateurs internes peuvent creer et gerer du contenu "
        "pedagogique, corriger des projets et fournir des retours detailles aux apprenants. Le "
        "systeme de certification peut etre personnalise pour delivrer des certifications internes "
        "reconnues par l'organisation, qui attestent de la maitrise de competences specifiques "
        "au contexte de l'entreprise."
    )
    add_body(story,
        "Les avantages de l'academie interne sont multiples : reduction des couts de formation "
        "externes de 40 a 60%, standardisation des competences techniques au sein de l'organisation, "
        "meilleure retention des collaborateurs grace a un plan de developpement clair, et "
        "conformite avec les exigences de securite et de confidentialite de l'entreprise. "
        "L'academie interne supporte le multi-tenant, permettant a une grande organisation de "
        "gerer plusieurs filiales ou departements avec des configurations independantes, tout "
        "en maintenant une vue globale au niveau du groupe. Le deploiement peut etre realise "
        "en mode SaaS (heberge par TechPath Pro), en mode cloud prive (dans le VPC de l'entreprise) "
        "ou en mode on-premise (sur les serveurs de l'entreprise)."
    )

    # =========================================================================
    # PARTIE 8 - INDUSTRIALISATION
    # =========================================================================
    story.append(PageBreak())
    add_heading(story, "PARTIE 8 - INDUSTRIALISATION", 0)

    # --- Section 43: Plan d'industrialisation du SaaS ---
    add_heading(story, "43. Plan d'industrialisation du SaaS", 1)
    add_body(story,
        "Le plan d'industrialisation de TechPath Pro definit les pratiques, les outils et les "
        "processus necessaires pour garantir la qualite, la securite, la performance et la "
        "scalabilite de la plateforme en production. L'industrialisation repose sur quatre piliers : "
        "le CI/CD (Integration Continue / Deploiement Continu), le monitoring et l'observabilite, "
        "la securite, et la scalabilite. Chaque pilier est concu pour supporter la croissance "
        "prevue de la plateforme et pour assurer un niveau de service compatible avec les attentes "
        "des clients entreprise."
    )
    add_body(story,
        "Le pipeline CI/CD est implemente avec GitHub Actions pour l'integration continue et "
        "ArgoCD pour le deploiement continu en strategie GitOps. Chaque commit declenche "
        "automatiquement une serie de tests : tests unitaires (Jest, pytest), tests d'integration, "
        "tests de regression visuelle (Percy), tests de performance (k6) et scan de securite "
        "(Snyk, SonarQube). Si tous les tests passent, le code est automatiquement deploye en "
        "environnement de staging pour validation. Le deploiement en production est declenche "
        "manuellement apres validation, avec une strategie de blue-green deployment qui garantit "
        "une indisponibilite zero."
    )
    add_body(story,
        "Le monitoring et l'observabilite s'appuient sur Datadog pour la collecte des metriques, "
        "des logs et des traces distribuees. Les dashboards Grafana fournissent une vue temps "
        "reel de l'etat de la plateforme, avec des alertes configurees sur les indicateurs "
        "critiques : taux d'erreur, temps de reponse, utilisation des ressources, saturation "
        "des bases de donnees. Le systeme d'alerting est integre avec PagerDuty pour la gestion "
        "des incidents, avec des procedures d'escalade definies et un processus de post-mortem "
        "obligratoire pour chaque incident de severite P1 ou P2."
    )

    add_spacer(story, 8)
    indus_headers = ["Pilier", "Outils", "Pratiques", "Objectif"]
    indus_rows = [
        ["CI/CD", "GitHub Actions, ArgoCD, Docker, Kubernetes",
         "TDD, code review, blue-green deploy, feature flags",
         "Zero downtime deploy, < 15 min pipeline"],
        ["Monitoring", "Datadog, Grafana, PagerDuty, OpenTelemetry",
         "SLI/SLO/SLA, alerting, post-mortem, chaos engineering",
         "99.9% uptime, < 200ms P99 latence"],
        ["Securite", "Snyk, SonarQube, Vault, Keycloak, AWS WAF",
         "OWASP Top 10, pen testing annuel, bug bounty, RGPD",
         "Zero breach, conformite RGPD/SOC2"],
        ["Scalabilite", "K8s HPA, RDS read replicas, Redis Cluster, CloudFront",
         "Auto-scaling, caching multi-niveau, CDN, DB sharding",
         "10K utilisateurs simultanes, < 500ms P99 sous charge"],
    ]
    story.append(make_table(indus_headers, indus_rows, [65, 120, 130, 136]))

    # --- Section 44: Ecrans principaux ---
    add_heading(story, "44. Ecrans principaux", 1)
    add_body(story,
        "L'interface utilisateur de TechPath Pro est concue selon les principes du design centré "
        "utilisateur, avec une attention particuliere portee a la simplicite, la clarte et "
        "l'efficacite. Les ecrans principaux sont organises autour de cinq zones fonctionnelles : "
        "le tableau de bord (Dashboard), l'espace d'apprentissage (Learning Space), l'espace "
        "projets (Project Space), l'espace veille (Watch Space) et l'espace administration "
        "(Admin Space). Chaque zone est accessible via une navigation principale persistante "
        "et une navigation secondaire contextuelle."
    )
    add_body(story,
        "Le tableau de bord est le point d'entree principal de l'application. Il affiche une "
        "vue synthetique de la progression de l'apprenant : parcours en cours avec avancement, "
        "prochaines actions recommandees, competences en cours d'acquisition, alertes de veille "
        "technologique et statistiques d'apprentissage. Le design utilise des cartes visuelles "
        "pour chaque section, avec des indicateurs de progression clairs et des call-to-action "
        "prominents pour reprendre l'apprentissage la ou il a ete interrompu."
    )
    add_body(story,
        "L'espace d'apprentissage est le coeur pedagogique de l'application. Il presente le "
        "contenu du module en cours avec un systeme de navigation a trois niveaux (module, lecon, "
        "etape) et un selecteur de profondeur d'explication. L'espace integre un editeur de code "
        "embarque (base sur Monaco Editor) avec execution en temps reel, un systeme de prise "
        "de notes personnelles, et un panneau de discussion avec le Mentat IA. L'espace projets "
        "centralise tous les projets de l'apprenant (mini-projets, fil rouge, final) avec un "
        "suivi detaille de l'avancement et un acces direct a l'environnement de developpement "
        "bac a sable."
    )

    add_spacer(story, 8)
    screen_headers = ["Ecran", "Zone", "Elements cles", "Interaction principale"]
    screen_rows = [
        ["Dashboard", "Tableau de bord",
         "Parcours en cours, progression, recommandations, alertes veille, stats",
         "Reprendre apprentissage, consulter alertes, voir stats"],
        ["Learning Space", "Espace d'apprentissage",
         "Contenu module, selecteur profondeur, editeur code, notes, Mentat IA",
         "Naviguer contenu, executer code, poser questions"],
        ["Project Space", "Espace projets",
         "Liste projets, avancement, environnement bac a sable, feedback",
         "Travailler sur projet, consulter feedback, deployer"],
        ["Watch Space", "Espace veille",
         "Flux veille personnalise, alertes, tendances, rapports",
         "Consulter veille, configurer alertes, partager"],
        ["Admin Space", "Espace administration",
         "Gestion utilisateurs, parcours, rapports, configuration, SSO",
         "Gerer equipe, assigner parcours, consulter rapports"],
    ]
    story.append(make_table(screen_headers, screen_rows, [75, 85, 165, 126]))

    # --- Section 45: Workflows utilisateur ---
    add_heading(story, "45. Workflows utilisateur", 1)
    add_body(story,
        "Les workflows utilisateur de TechPath Pro definissent les parcours d'interaction "
        "typiques entre l'utilisateur et la plateforme. Le workflow principal est le parcours "
        "d'apprentissage quotidien : l'apprenant se connecte, consulte son tableau de bord, "
        "reprend son module en cours, lit le contenu theorique a son niveau de profondeur "
        "prefere, realise les exercices pratiques, soumet son code, recoit un feedback "
        "personnalise, et ajuste sa progression en fonction des resultats. Ce workflow est "
        "concour pour etre fluide et gratifiant, avec des micro-victoires a chaque session."
    )
    add_body(story,
        "Le workflow de projet suit un processus plus structure : l'apprenant recoit le cahier "
        "des charges, configure son environnement de developpement, realise le projet par etapes "
        "avec des commits reguliers, soumet les livrables a chaque jalon, recoit un feedback "
        "detaille, apporte les corrections necessaires, et presente le projet final pour evaluation. "
        "Le systeme accompagne l'apprenant a chaque etape avec des indices progressifs et un "
        "accompagnement du Mentat IA en cas de blocage prolonge."
    )
    add_body(story,
        "Le workflow entreprise est distinct et complementaire. Le manager cree une academie "
        "interne, invite ses collaborateurs, definit les referentiels de competences et assigne "
        "des parcours. Il suit la progression de l'equipe via le tableau de bord manager, "
        "intervient en cas de decrochage detecte, genere des rapports periodiques et ajuste "
        "les plans de formation en fonction des resultats. Le workflow d'administration systeme "
        "couvre la gestion des utilisateurs, la configuration du SSO, la gestion des abonnements, "
        "l'acces aux logs et la maintenance de la plateforme."
    )

    add_spacer(story, 8)
    wf_headers = ["Workflow", "Etapes cles", "Declencheur", "Resultat attendu"]
    wf_rows = [
        ["Apprentissage quotidien",
         "Connexion -> Dashboard -> Module -> Contenu -> Exercices -> Feedback -> Progression",
         "Connexion de l'apprenant",
         "Progression mesuree, competence validee"],
        ["Projet tuteur",
         "Cahier des charges -> Environnement -> Realisation -> Soumission -> Feedback -> Correction -> Evaluation",
         "Atteinte du jalon projet dans le parcours",
         "Projet complete et evalue"],
        ["Onboarding",
         "Inscription -> Questionnaire adaptatif -> Profil -> Parcours recommande -> Premier module",
         "Nouvelle inscription",
         "Apprenant positionne et engage"],
        ["Evaluation sommative",
         "Revision -> Examen -> Correction -> Score -> Certification (si reussite)",
         "Fin de module ou de parcours",
         "Score detaille et/ou certification"],
        ["Gestion equipe (Manager)",
         "Dashboard equipe -> Analyse ecarts -> Assignation parcours -> Suivi -> Rapport",
         "Connexion du manager",
         "Visibilite equipe, actions correctives"],
    ]
    story.append(make_table(wf_headers, wf_rows, [80, 160, 100, 111]))

    # =========================================================================
    # CLOSING
    # =========================================================================
    story.append(PageBreak())
    add_heading(story, "Conclusion", 1)
    add_body(story,
        "Ce document de cadrage produit definit de maniere exhaustive la vision, l'architecture, "
        "les fonctionnalites et la strategie de lancement de TechPath Pro. La plateforme se "
        "positionne comme une solution premium et differentiante sur le marche EdTech, avec "
        "une proposition de valeur claire : transformer des debutants en experts operationnels "
        "grace a un parcours guide, personnalise et fondamentalement pratique. L'originalite "
        "de l'approche reside dans la combination de trois decennies d'expertise pedagogique "
        "avec les dernieres avancees en intelligence artificielle, creant une experience "
        "d'apprentissage sans precedent en termes de personnalisation et d'efficacite."
    )
    add_body(story,
        "Les prochaines etapes sont clairement definies : finalisation du MVP en 8 a 10 semaines, "
        "lancement en beta privee, iteration rapide basee sur les retours utilisateurs, puis "
        "expansion progressive vers la V1 complete. Le succes de TechPath Pro repose sur "
        "l'execution rigoureuse de la roadmap, la qualite du contenu pedagogique et la capacite "
        "du moteur de personnalisation a deliverer une experience veritablement sur-mesure. "
        "L'equipe fondatrice est convaincue que TechPath Pro peut devenir la reference en matiere "
        "de formation technique operationnelle, en demonstrant qu'une formation bien concue peut "
        "transformer une carriere en quelques mois plutot qu'en quelques annees."
    )
    add_body(story,
        "Ce document servira de reference tout au long du developpement du produit. Il sera "
        "mis a jour regulierement en fonction des retours utilisateurs, des evolutions du "
        "marche et des avances technologiques. Chaque modification sera tracee et justifiee, "
        "garantissant la coherence de la vision produit et la traceabilite des decisions. "
        "L'objectif final reste inchangé : faire de TechPath Pro la plateforme de reference "
        "pour quiconque souhaite acquerir des competences techniques operationnelles, quel "
        "que soit son point de depart."
    )

    return story


# =============================================================================
# MAIN - BUILD THE PDF
# =============================================================================

def main():
    output_path = '/home/z/my-project/download/techpath-pro-cadrage-produit.pdf'

    # Ensure output directory exists
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    doc = TocDocTemplate(
        output_path,
        pagesize=A4,
        leftMargin=LEFT_MARGIN,
        rightMargin=RIGHT_MARGIN,
        topMargin=TOP_MARGIN,
        bottomMargin=BOTTOM_MARGIN,
        title='TechPath Pro - Document de Cadrage Produit',
        author='TechPath Pro',
        subject='Cadrage Produit SaaS',
    )

    story = build_document()

    # Use multiBuild for TOC support
    doc.multiBuild(story)

    print(f"PDF generated successfully: {output_path}")
    print(f"File size: {os.path.getsize(output_path) / 1024:.1f} KB")


if __name__ == '__main__':
    main()
