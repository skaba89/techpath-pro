#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
TechPath Pro - Parcours de Formation
Generate comprehensive training path PDF for 15 technical domains.
"""

import os
import hashlib
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm, inch
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, CondPageBreak, KeepTogether
)
from reportlab.platypus.tableofcontents import TableOfContents
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily

# ═══════════════════════════════════════════════════════════
# FONT REGISTRATION
# ═══════════════════════════════════════════════════════════
pdfmetrics.registerFont(TTFont('Microsoft YaHei', '/usr/share/fonts/truetype/chinese/msyh.ttf'))
pdfmetrics.registerFont(TTFont('SimHei', '/usr/share/fonts/truetype/chinese/SimHei.ttf'))
pdfmetrics.registerFont(TTFont('SarasaMonoSC', '/usr/share/fonts/truetype/chinese/SarasaMonoSC-Regular.ttf'))
pdfmetrics.registerFont(TTFont('Times New Roman', '/usr/share/fonts/truetype/english/Times-New-Roman.ttf'))
pdfmetrics.registerFont(TTFont('Calibri', '/usr/share/fonts/truetype/english/calibri-regular.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuSans', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))

registerFontFamily('SimHei', normal='SimHei', bold='SimHei')
registerFontFamily('Times New Roman', normal='Times New Roman', bold='Times New Roman')
registerFontFamily('Microsoft YaHei', normal='Microsoft YaHei', bold='Microsoft YaHei')
registerFontFamily('Calibri', normal='Calibri', bold='Calibri')
registerFontFamily('DejaVuSans', normal='DejaVuSans', bold='DejaVuSans')

# ═══════════════════════════════════════════════════════════
# COLOR PALETTE
# ═══════════════════════════════════════════════════════════
PAGE_BG       = colors.HexColor('#eff1f1')
CARD_BG       = colors.HexColor('#e8eaea')
TABLE_STRIPE  = colors.HexColor('#e9eced')
HEADER_FILL   = colors.HexColor('#546872')
COVER_BLOCK   = colors.HexColor('#54646c')
BORDER_COLOR  = colors.HexColor('#bcc7cc')
ICON_COLOR    = colors.HexColor('#4384a5')
ACCENT        = colors.HexColor('#b64620')
ACCENT_2      = colors.HexColor('#4fbc32')
TEXT_PRIMARY   = colors.HexColor('#1c1e1f')
TEXT_MUTED     = colors.HexColor('#838a8d')

# ═══════════════════════════════════════════════════════════
# PAGE SETUP
# ═══════════════════════════════════════════════════════════
PAGE_W, PAGE_H = A4
LEFT_MARGIN = 1.5 * cm
RIGHT_MARGIN = 1.5 * cm
TOP_MARGIN = 2 * cm
BOTTOM_MARGIN = 2 * cm
AVAILABLE_WIDTH = PAGE_W - LEFT_MARGIN - RIGHT_MARGIN

# ═══════════════════════════════════════════════════════════
# STYLES
# ═══════════════════════════════════════════════════════════
FONT_BODY = 'SimHei'
FONT_HEADING = 'SimHei'
FONT_TABLE = 'SimHei'

style_h1 = ParagraphStyle(
    name='H1', fontName=FONT_HEADING, fontSize=20, leading=28,
    textColor=ACCENT, spaceBefore=18, spaceAfter=10,
    alignment=TA_LEFT
)

style_h2 = ParagraphStyle(
    name='H2', fontName=FONT_HEADING, fontSize=15, leading=22,
    textColor=HEADER_FILL, spaceBefore=14, spaceAfter=8,
    alignment=TA_LEFT
)

style_h3 = ParagraphStyle(
    name='H3', fontName=FONT_HEADING, fontSize=12, leading=18,
    textColor=ICON_COLOR, spaceBefore=10, spaceAfter=6,
    alignment=TA_LEFT
)

style_body = ParagraphStyle(
    name='Body', fontName=FONT_BODY, fontSize=10, leading=16,
    textColor=TEXT_PRIMARY, spaceBefore=2, spaceAfter=4,
    alignment=TA_LEFT, wordWrap='CJK'
)

style_th = ParagraphStyle(
    name='TH', fontName=FONT_TABLE, fontSize=9.5, leading=14,
    textColor=colors.white, alignment=TA_CENTER,
    wordWrap='CJK'
)

style_td = ParagraphStyle(
    name='TD', fontName=FONT_TABLE, fontSize=9, leading=13.5,
    textColor=TEXT_PRIMARY, alignment=TA_LEFT,
    wordWrap='CJK'
)

style_td_center = ParagraphStyle(
    name='TDCenter', fontName=FONT_TABLE, fontSize=9, leading=13.5,
    textColor=TEXT_PRIMARY, alignment=TA_CENTER,
    wordWrap='CJK'
)

style_toc_title = ParagraphStyle(
    name='TOCTitle', fontName=FONT_HEADING, fontSize=22, leading=30,
    textColor=ACCENT, spaceBefore=0, spaceAfter=20,
    alignment=TA_LEFT
)

style_toc_h1 = ParagraphStyle(
    name='TOCH1', fontName=FONT_HEADING, fontSize=13, leading=20,
    leftIndent=20, textColor=TEXT_PRIMARY
)

style_toc_h2 = ParagraphStyle(
    name='TOCH2', fontName=FONT_BODY, fontSize=11, leading=18,
    leftIndent=40, textColor=TEXT_MUTED
)

style_intro = ParagraphStyle(
    name='Intro', fontName=FONT_BODY, fontSize=10.5, leading=17,
    textColor=TEXT_MUTED, spaceBefore=4, spaceAfter=8,
    alignment=TA_LEFT, wordWrap='CJK'
)

style_project = ParagraphStyle(
    name='Project', fontName=FONT_BODY, fontSize=10, leading=16,
    textColor=TEXT_PRIMARY, spaceBefore=4, spaceAfter=6,
    alignment=TA_LEFT, wordWrap='CJK',
    leftIndent=12, borderPadding=6,
    borderColor=ACCENT, borderWidth=0, borderRadius=0
)

# ═══════════════════════════════════════════════════════════
# DOCUMENT TEMPLATE WITH TOC SUPPORT
# ═══════════════════════════════════════════════════════════
class TocDocTemplate(SimpleDocTemplate):
    def afterFlowable(self, flowable):
        if hasattr(flowable, 'bookmark_name'):
            level = getattr(flowable, 'bookmark_level', 0)
            text = getattr(flowable, 'bookmark_text', '')
            key = getattr(flowable, 'bookmark_key', '')
            self.notify('TOCEntry', (level, text, self.page, key))

# ═══════════════════════════════════════════════════════════
# HELPER FUNCTIONS
# ═══════════════════════════════════════════════════════════

def add_heading(text, style, level=0):
    key = 'h_%s' % hashlib.md5(text.encode('utf-8')).hexdigest()[:8]
    p = Paragraph('<a name="%s"/>%s' % (key, text), style)
    p.bookmark_name = text
    p.bookmark_level = level
    p.bookmark_text = text
    p.bookmark_key = key
    return p

def make_table(headers, rows, col_widths=None):
    """Create a formatted table with header and data rows."""
    data = []
    header_row = [Paragraph('<b>%s</b>' % h, style_th) for h in headers]
    data.append(header_row)
    for row in rows:
        data_row = []
        for i, cell in enumerate(row):
            if i == 0:
                data_row.append(Paragraph(str(cell), style_td_center))
            else:
                data_row.append(Paragraph(str(cell), style_td))
        data.append(data_row)

    if col_widths is None:
        n_cols = len(headers)
        col_widths = [AVAILABLE_WIDTH / n_cols] * n_cols

    table = Table(data, colWidths=col_widths, hAlign='CENTER', repeatRows=1)

    style_cmds = [
        ('BACKGROUND', (0, 0), (-1, 0), HEADER_FILL),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('GRID', (0, 0), (-1, -1), 0.5, BORDER_COLOR),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ]
    for i in range(1, len(data)):
        bg = colors.white if i % 2 == 1 else TABLE_STRIPE
        style_cmds.append(('BACKGROUND', (0, i), (-1, i), bg))

    table.setStyle(TableStyle(style_cmds))
    return table

def add_domain_section(story, domain_name, domain_data):
    """Add a complete domain section with all 13 subsections."""
    # H1 - Domain title
    story.append(CondPageBreak(120))
    story.append(add_heading(domain_name, style_h1, level=0))
    story.append(Spacer(1, 6))

    # Introduction paragraph
    story.append(Paragraph(domain_data.get('intro', ''), style_intro))
    story.append(Spacer(1, 8))

    # 1. Vue d'ensemble du parcours
    story.append(add_heading('''1. Vue d'ensemble du parcours''', style_h2, level=1))
    story.append(Spacer(1, 4))
    overview = domain_data.get('overview', [])
    if overview:
        cw = [0.08 * AVAILABLE_WIDTH, 0.18 * AVAILABLE_WIDTH, 0.74 * AVAILABLE_WIDTH]
        story.append(make_table(
            ['Niveau', 'Duree', 'Objectif principal'],
            overview, col_widths=cw
        ))
    story.append(Spacer(1, 12))

    # 2. Modules par niveau
    story.append(add_heading('''2. Modules par niveau''', style_h2, level=1))
    story.append(Spacer(1, 4))
    modules = domain_data.get('modules', [])
    if modules:
        cw = [0.10 * AVAILABLE_WIDTH, 0.22 * AVAILABLE_WIDTH, 0.38 * AVAILABLE_WIDTH, 0.30 * AVAILABLE_WIDTH]
        story.append(make_table(
            ['Niveau', 'Module', 'Description', 'Competences visees'],
            modules, col_widths=cw
        ))
    story.append(Spacer(1, 12))

    # 3. Prérequis
    story.append(add_heading('''3. Prerequis''', style_h2, level=1))
    story.append(Spacer(1, 4))
    prereqs = domain_data.get('prereqs', [])
    if prereqs:
        cw = [0.12 * AVAILABLE_WIDTH, 0.44 * AVAILABLE_WIDTH, 0.44 * AVAILABLE_WIDTH]
        story.append(make_table(
            ['Niveau', 'Prerequis techniques', 'Prerequis conceptuels'],
            prereqs, col_widths=cw
        ))
    story.append(Spacer(1, 12))

    # 4. Objectifs par niveau
    story.append(add_heading('''4. Objectifs par niveau''', style_h2, level=1))
    story.append(Spacer(1, 4))
    objectives = domain_data.get('objectives', [])
    if objectives:
        cw = [0.12 * AVAILABLE_WIDTH, 0.50 * AVAILABLE_WIDTH, 0.38 * AVAILABLE_WIDTH]
        story.append(make_table(
            ['Niveau', 'Objectifs operationnels', 'Criteres de reussite'],
            objectives, col_widths=cw
        ))
    story.append(Spacer(1, 12))

    # 5. Documents de formation
    story.append(add_heading('''5. Documents de formation''', style_h2, level=1))
    story.append(Spacer(1, 4))
    docs = domain_data.get('docs', [])
    if docs:
        cw = [0.15 * AVAILABLE_WIDTH, 0.12 * AVAILABLE_WIDTH, 0.48 * AVAILABLE_WIDTH, 0.25 * AVAILABLE_WIDTH]
        story.append(make_table(
            ['Type', 'Niveau', 'Contenu', 'Format'],
            docs, col_widths=cw
        ))
    story.append(Spacer(1, 12))

    # 6. Exercices pratiques
    story.append(add_heading('''6. Exercices pratiques''', style_h2, level=1))
    story.append(Spacer(1, 4))
    exercises = domain_data.get('exercises', [])
    if exercises:
        cw = [0.10 * AVAILABLE_WIDTH, 0.30 * AVAILABLE_WIDTH, 0.15 * AVAILABLE_WIDTH, 0.45 * AVAILABLE_WIDTH]
        story.append(make_table(
            ['Niveau', 'Exercice', 'Duree', 'Competence visee'],
            exercises, col_widths=cw
        ))
    story.append(Spacer(1, 12))

    # 7. Mini-projets
    story.append(add_heading('''7. Mini-projets''', style_h2, level=1))
    story.append(Spacer(1, 4))
    miniprojects = domain_data.get('miniprojects', [])
    if miniprojects:
        cw = [0.10 * AVAILABLE_WIDTH, 0.25 * AVAILABLE_WIDTH, 0.40 * AVAILABLE_WIDTH, 0.25 * AVAILABLE_WIDTH]
        story.append(make_table(
            ['Niveau', 'Projet', 'Description', 'Technologies'],
            miniprojects, col_widths=cw
        ))
    story.append(Spacer(1, 12))

    # 8. Projet final
    story.append(add_heading('''8. Projet final''', style_h2, level=1))
    story.append(Spacer(1, 4))
    final_project = domain_data.get('final_project', '')
    if final_project:
        story.append(Paragraph(final_project, style_project))
        # Final project details table
        fp_details = domain_data.get('final_project_details', [])
        if fp_details:
            cw = [0.25 * AVAILABLE_WIDTH, 0.75 * AVAILABLE_WIDTH]
            story.append(Spacer(1, 6))
            story.append(make_table(
                ['Aspect', 'Description'],
                fp_details, col_widths=cw
            ))
    story.append(Spacer(1, 12))

    # 9. Mise en production
    story.append(add_heading('''9. Mise en production''', style_h2, level=1))
    story.append(Spacer(1, 4))
    production = domain_data.get('production', [])
    if production:
        cw = [0.20 * AVAILABLE_WIDTH, 0.50 * AVAILABLE_WIDTH, 0.30 * AVAILABLE_WIDTH]
        story.append(make_table(
            ['Etape', 'Description', 'Outils'],
            production, col_widths=cw
        ))
    story.append(Spacer(1, 12))

    # 10. Industrialisation
    story.append(add_heading('''10. Industrialisation''', style_h2, level=1))
    story.append(Spacer(1, 4))
    industrial = domain_data.get('industrial', [])
    if industrial:
        cw = [0.22 * AVAILABLE_WIDTH, 0.45 * AVAILABLE_WIDTH, 0.33 * AVAILABLE_WIDTH]
        story.append(make_table(
            ['Aspect', 'Description', 'Bonnes pratiques'],
            industrial, col_widths=cw
        ))
    story.append(Spacer(1, 12))

    # 11. Préparation mission client
    story.append(add_heading('''11. Preparation mission client''', style_h2, level=1))
    story.append(Spacer(1, 4))
    mission = domain_data.get('mission', [])
    if mission:
        cw = [0.22 * AVAILABLE_WIDTH, 0.50 * AVAILABLE_WIDTH, 0.28 * AVAILABLE_WIDTH]
        story.append(make_table(
            ['Competence', 'Description', 'Niveau attendu'],
            mission, col_widths=cw
        ))
    story.append(Spacer(1, 12))

    # 12. Préparation entretien
    story.append(add_heading('''12. Preparation entretien''', style_h2, level=1))
    story.append(Spacer(1, 4))
    interview = domain_data.get('interview', [])
    if interview:
        cw = [0.30 * AVAILABLE_WIDTH, 0.45 * AVAILABLE_WIDTH, 0.25 * AVAILABLE_WIDTH]
        story.append(make_table(
            ['Question type', 'Reponse attendue', 'Niveau'],
            interview, col_widths=cw
        ))
    story.append(Spacer(1, 12))

    # 13. Livrables finaux
    story.append(add_heading('''13. Livrables finaux''', style_h2, level=1))
    story.append(Spacer(1, 4))
    deliverables = domain_data.get('deliverables', [])
    if deliverables:
        cw = [0.22 * AVAILABLE_WIDTH, 0.50 * AVAILABLE_WIDTH, 0.28 * AVAILABLE_WIDTH]
        story.append(make_table(
            ['Livrable', 'Description', 'Format'],
            deliverables, col_widths=cw
        ))
    story.append(Spacer(1, 18))


# ═══════════════════════════════════════════════════════════
# DOMAIN DATA - ALL 15 DOMAINS
# ═══════════════════════════════════════════════════════════

DOMAINS = {}

# ─────────────────────────────────────────────────────────
# 1. DATA ENGINEER
# ─────────────────────────────────────────────────────────
DOMAINS['Data Engineer'] = {
    'intro': '''Le parcours Data Engineer forme les apprenants de la decouverte du metier jusqu'a la maitrise complete de l'architecture data en production. Ce chemin couvre l'ensemble des competences necessaires pour concevoir, construire et maintenir des plateformes de donnees robustes, scalables et securisees dans un contexte professionnel exigeant.''',
    'overview': [
        ['N0', '3 heures', '''Decouvrir le metier du data engineering, comprendre les enjeux de la donnee en entreprise et les differents roles de la data team.'''],
        ['N1', '20 heures', '''Maitriser les fondamentaux de SQL et Python pour la manipulation de donnees, savoir ecrire des requetes et scripts simples.'''],
        ['N2', '40 heures', '''Concevoir des pipelines ETL simples, modeliser des schemas relationnels et comprendre les patterns de donnees.'''],
        ['N3', '60 heures', '''Construire des pipelines robustes et orchetres avec Airflow, gerer la qualite et la gouvernance des donnees.'''],
        ['N4', '80 heures', '''Architecturer des plateformes data, implementer le streaming temps reel et optimiser les performances.'''],
        ['N5', '100 heures', '''Mener des projets data en production en tant que lead, definir les standards et mentor des equipes.'''],
    ],
    'modules': [
        ['N0', '''Introduction au Data Engineering''', '''Decouverte du role du data engineer, du cycle de vie des donnees et de l'ecosysteme technologique.''', '''Comprehension du metier et du paysage data'''],
        ['N1', '''Bases de donnees relationnelles''', '''Architecture des SGBDR, modelisation conceptuelle et logique, normalisation, contraintes.''', '''Modelisation relationnelle, SQL DDL/DML'''],
        ['N1', '''SQL fondamental''', '''Requetes SELECT, filtres, jointures, agregations, sous-requetes pour extraire et transformer les donnees.''', '''Requetes SQL de base a intermediaire'''],
        ['N1', '''Python pour la donnee''', '''Pandas, numpy, manipulation de dataframes, lecture/ecriture de fichiers, API calls basiques.''', '''Pandas, numpy, ECR de fichiers'''],
        ['N2', '''ETL/ELT fondamentaux''', '''Principes d'extraction, transformation et chargement, patterns ETL vs ELT, outils du marche.''', '''Conception de pipelines ETL simples'''],
        ['N2', '''Data modeling avance''', '''Schema en etoile, flocon, Data Vault, modelisation dimensionnelle pour le data warehousing.''', '''Modelisation dimensionnelle avancee'''],
        ['N2', '''Data quality basics''', '''Profiling, validation, nettoyage, deduplication, gestion des valeurs manquantes.''', '''Assurance qualite des donnees'''],
        ['N3', '''Orchestration avec Airflow''', '''DAGs, operators, sensors, XCom, hooks, deploiement et monitoring des pipelines.''', '''Orchestration de workflows data'''],
        ['N3', '''Cloud Data Warehouses''', '''Snowflake, BigQuery, Redshift : architecture, optimisation, couts, cas d'usage.''', '''Data warehousing cloud natif'''],
        ['N3', '''Data governance''', '''Catalogage, lineage, metadata management, conformite RGPD, policies d'acces.''', '''Gouvernance et conformite des donnees'''],
        ['N4', '''Streaming temps reel''', '''Kafka, Kinesis, architecture streaming, exactly-once, processing temps reel.''', '''Architecture et implementation streaming'''],
        ['N4', '''Architecture data platform''', '''Patterns d'architecture (lakehouse, mesh, fabric), choix technologiques, trade-offs.''', '''Conception d'architecture data'''],
        ['N4', '''CI/CD pour la data''', '''Tests automatises, deploiement continu, versionning des pipelines et des schemas.''', '''Pratiques DevOps appliquees a la data'''],
        ['N5', '''Leadership technique data''', '''Standards techniques, code review, mentorat, communication avec les stakeholders.''', '''Lead technique et influence'''],
    ],
    'prereqs': [
        ['N0', '''Aucun prerequis technique''', '''Curiosite pour la donnee et la technologie'''],
        ['N1', '''Notions de programmation utiles''', '''Comprehension basique des bases de donnees'''],
        ['N2', '''SQL intermediaire, Python basique''', '''Comprehension des processus d'entreprise'''],
        ['N3', '''ETL/ELT, data modeling, Python avance''', '''Architecture logicielle, principes DevOps'''],
        ['N4', '''Orchestration, data warehousing cloud''', '''Architecture distribuee, systemes temps reel'''],
        ['N5', '''Architecture data, streaming, gouvernance''', '''Management d'equipe, communication avancee'''],
    ],
    'objectives': [
        ['N0', '''Comprendre le role et les responsabilites du data engineer dans l'ecosysteme data.''', '''Quiz de comprehension avec 80% de reussite'''],
        ['N1', '''Ecrire des requetes SQL et scripts Python pour manipuler des donnees.''', '''Completer 10 exercices SQL et 5 scripts Python'''],
        ['N2', '''Construire des pipelines ETL fonctionnels et modeliser des schemas.''', '''Realiser un mini-projet ETL complet'''],
        ['N3', '''Deployer des pipelines orchetres, gerer la qualite et la gouvernance.''', '''Projet avec Airflow + data quality + documentation'''],
        ['N4', '''Architecturer une plateforme data avec streaming et optimisation.''', '''Architecture complete + benchmark de performance'''],
        ['N5', '''Mener un projet data de bout en bout en production.''', '''Projet final production-ready avec revue de code'''],
    ],
    'docs': [
        ['Cours', 'N0', '''Introduction au data engineering : roles, ecosysteme, carrières''', '''PDF interactif + video 30min'''],
        ['TP guide', 'N1', '''Exercices SQL de base a intermediaire avec corrections''', '''Notebook Jupyter'''],
        ['Reference', 'N1', '''Guide Python Pandas : manipulation de donnees''', '''PDF + code source'''],
        ['TP guide', 'N2', '''Construction pas-a-pas d'un pipeline ETL''', '''Notebook + dataset'''],
        ['Cours', 'N2', '''Data modeling dimensionnel : theorie et pratique''', '''PDF + schemas'''],
        ['Cours', 'N3', '''Airflow de la theorie a la production''', '''PDF + DAGs exemples'''],
        ['Reference', 'N3', '''Guide Cloud Data Warehouses : comparatif et patterns''', '''PDF comparatif'''],
        ['Cours', 'N4', '''Architecture streaming : Kafka et au-dela''', '''PDF + architecture diagrams'''],
        ['Reference', 'N4', '''Patterns d'architecture data platform''', '''PDF + templates'''],
        ['Cours', 'N5', '''Leadership technique et bonnes pratiques data''', '''PDF + retours d'experience'''],
    ],
    'exercises': [
        ['N1', '''Requetes SQL sur une base e-commerce''', '''2 heures''', '''Jointures, agregations, filtres'''],
        ['N1', '''Nettoyage de dataset avec Pandas''', '''1.5 heures''', '''Data cleaning, transformation'''],
        ['N2', '''Conception d'un schema dimensionnel''', '''3 heures''', '''Star schema, surrogates keys'''],
        ['N2', '''Pipeline ETL Python simple''', '''4 heures''', '''Extract, transform, load'''],
        ['N3', '''DAG Airflow avec validation data quality''', '''3 heures''', '''Orchestration, data quality checks'''],
        ['N3', '''Optimisation de requetes data warehouse''', '''2 heures''', '''Query tuning, indexing, partitioning'''],
        ['N4', '''Pipeline streaming Kafka + processing''', '''4 heures''', '''Streaming architecture, exactly-once'''],
        ['N4', '''Benchmark architecture data platform''', '''3 heures''', '''Performance analysis, capacity planning'''],
        ['N5', '''Code review de pipeline data''', '''2 heures''', '''Best practices, security review'''],
        ['N5', '''Presentation d'architecture data''', '''1.5 heures''', '''Communication technique, ADR'''],
    ],
    'miniprojects': [
        ['N2', '''Pipeline ETL e-commerce''', '''Construire un pipeline complet d'extraction, transformation et chargement pour des donnees e-commerce avec validation et logging.''', '''Python, SQL, Pandas'''],
        ['N3', '''Data warehouse retail''', '''Implementer un data warehouse pour le secteur retail avec modelisation en etoile, ingestion orchetree et rapports.''', '''dbt, Snowflake, Airflow'''],
        ['N4', '''Streaming analytics''', '''Construire un systeme d'analytics temps reel avec ingestion streaming, traitement et visualisation live.''', '''Kafka, Spark Streaming, Grafana'''],
        ['N5', '''Data platform design''', '''Concevoir et documenter l'architecture complete d'une plateforme data pour une entreprise du secteur finance.''', '''Multi-outils, architecture docs'''],
    ],
    'final_project': '''<b>Plateforme Data Complete</b> - Concevoir et deployer une plateforme data de bout en bout integrant l'ingestion multi-sources (API, fichiers, streaming), les transformations dbt avec tests automatises, l'orchestration Airflow avec monitoring, le data warehouse Snowflake optimise, et une documentation technique complete incluant le data lineage et les runbooks operationnels. Le projet doit demontrer la maitrise de l'architecture, la gestion de la qualite, et la capacite a operer en production.''',
    'final_project_details': [
        ['Ingestion', '''Pipeline multi-sources (API REST, S3, Kafka) avec gestion des erreurs et retry'''],
        ['Transformation', '''Modeles dbt avec tests, documentation auto-generee, incremental models'''],
        ['Orchestration', '''DAGs Airflow avec SLA, alerting, dependances et backfill'''],
        ['Stockage', '''Data warehouse Snowflake avec clustering, RBAC, resource monitoring'''],
        ['Qualite', '''Great Expectations pour la validation, data profiling automatique'''],
        ['Documentation', '''Data catalog, lineage, runbooks, ADR (Architecture Decision Records)'''],
    ],
    'production': [
        ['Deploiement', '''Mise en production des pipelines avec CI/CD et blue/green deployment''', '''GitHub Actions, dbt Cloud'''],
        ['Monitoring', '''Supervision des pipelines, alertes sur echecs et SLA breaches''', '''Prometheus, Grafana, PagerDuty'''],
        ['Scaling', '''Gestion de la montee en charge, optimisation des ressources''', '''Kubernetes, auto-scaling'''],
        ['Securite', '''Chiffrement, gestion des secrets, audit des acces''', '''Vault, KMS, IAM policies'''],
        ['Runbooks', '''Documentation des procedures operationnelles et d'incident''', '''Confluence, Notion'''],
    ],
    'industrial': [
        ['Data contracts', '''Contrats formels entre producteurs et consommateurs de donnees garantissant le schema et la qualite.''', '''Schema Registry, Avro/Protobuf'''],
        ['Data lineage', '''Tracabilite complete du parcours des donnees de la source au rapport final.''', '''OpenLineage, DataHub, Atlan'''],
        ['Tests automatises', '''Suite de tests unitaires, d'integration et de regression pour les pipelines data.''', '''pytest, Great Expectations, dbt tests'''],
        ['Documentation auto', '''Documentation technique generee automatiquement a partir du code et des metadonnees.''', '''dbt docs, MkDocs, Sphinx'''],
        ['CI/CD data', '''Pipelines d'integration et deploiement continus adaptes au contexte data.''', '''GitHub Actions, dbt Cloud, Airflow CI'''],
    ],
    'mission': [
        ['Architecture data', '''Capacite a concevoir une architecture data adaptee aux besoins business et techniques du client.''', '''N4-N5'''],
        ['Pipeline ETL/ELT', '''Maitrise de la construction et du deploiement de pipelines de donnees robustes et performants.''', '''N3-N4'''],
        ['Data quality', '''Implementation de strategies de validation et de monitoring de la qualite des donnees.''', '''N3-N4'''],
        ['Cloud data', '''Competence sur les plateformes data cloud (Snowflake, BigQuery, Databricks).''', '''N3-N5'''],
        ['Communication', '''Capacite a expliquer les choix techniques et a collaborer avec les equipes metier.''', '''N4-N5'''],
    ],
    'interview': [
        ['Comment concevez-vous une architecture data end-to-end ?', '''Decrite les couches ingestion, stockage, transformation, serving et monitoring avec les trade-offs.''', '''N4-N5'''],
        ['Quels sont les trade-offs entre batch et streaming ?', '''Comparer latence, cout, complexite et cas d'usage avec des exemples concrets.''', '''N3-N5'''],
        ['Comment modelisez-vous un data warehouse ? Star vs Snowflake ?', '''Expliquer les deux approches avec les avantages, inconvénients et cas d'usage.''', '''N3-N4'''],
        ['Comment gérez-vous la dette technique data ?', '''Strategie de priorisation, refactoring incrementale, documentation et tests.''', '''N4-N5'''],
        ['Expliquez le data lineage et son importance.''', '''Definition, outils, integration dans le cycle de vie, valeur pour la gouvernance.''', '''N3-N4'''],
    ],
    'deliverables': [
        ['Architecture data complete', '''Document d'architecture avec diagrammes, choix technologiques et justifications.''', '''PDF + diagrammes'''],
        ['Pipeline data operationnel', '''Pipeline ETL/ELT complet deploye en production avec monitoring.''', '''Code + documentation'''],
        ['Data warehouse optimise', '''Data warehouse avec modelisation, optimisation et RBAC configures.''', '''SQL + schemas + docs'''],
        ['Rapport de qualite', '''Rapport de data quality avec metriques, tests et plan d'amelioration.''', '''PDF + dashboard'''],
        ['Documentation technique', '''Documentation complete incluant lineage, runbooks et ADR.''', '''Wiki + PDF'''],
    ],
}

# ─────────────────────────────────────────────────────────
# 2. CLOUD ENGINEER
# ─────────────────────────────────────────────────────────
DOMAINS['Cloud Engineer'] = {
    'intro': '''Le parcours Cloud Engineer forme les professionnels de la decouverte du cloud computing jusqu'a la maitrise de l'architecture multi-cloud en production. Ce parcours couvre l'ensemble des competences pour concevoir, deployer et operer des infrastructures cloud resilientes, securisees et optimisees.''',
    'overview': [
        ['N0', '3 heures', '''Comprendre les concepts fondamentaux du cloud computing et les differents modeles de service.'''],
        ['N1', '25 heures', '''Maitriser les services fondamentaux AWS, Azure ou GCP : compute, storage, networking.'''],
        ['N2', '50 heures', '''Architecturer des solutions cloud et maitriser l'Infrastructure as Code avec Terraform.'''],
        ['N3', '70 heures', '''Implementer des architectures multi-cloud avancees avec securite et gouvernance.'''],
        ['N4', '90 heures', '''Maitriser les paradigmes cloud-native, le FinOps et l'excellence operationnelle.'''],
        ['N5', '120 heures', '''Concevoir des strategies cloud enterprise et diriger des equipes cloud.'''],
    ],
    'modules': [
        ['N0', '''Fondamentaux cloud''', '''Modeles IaaS/PaaS/SaaS, deploiement public/prive/hybride, avantages et defis du cloud.''', '''Comprehension du cloud computing'''],
        ['N1', '''Compute and Storage''', '''Instances VM, containers, stockage objet/bloc/fichier, choix et optimisation.''', '''Services compute et storage cloud'''],
        ['N1', '''Networking cloud''', '''VPC, sous-reseaux, load balancers, CDN, DNS, peering et connectivite hybride.''', '''Reseau cloud et connectivite'''],
        ['N1', '''IAM et Securite''', '''Identite, acces, roles, policies, chiffrement, compliance et audit cloud.''', '''Gestion des acces et securite cloud'''],
        ['N2', '''Infrastructure as Code''', '''Terraform fundamentals, modules, state management, workspaces et CI/CD.''', '''Automatisation infrastructure avec Terraform'''],
        ['N2', '''Containers et Orchestration''', '''Docker, Kubernetes basics, deploiement containerise, registries et securite.''', '''Containerisation et orchestration'''],
        ['N2', '''Architecture cloud''', '''Patterns architecturaux, haute disponibilite, disaster recovery, scaling.''', '''Conception d'architectures cloud'''],
        ['N3', '''Multi-cloud strategy''', '''Strategies multi-cloud, abstraction, portabilite, lock-in et migration.''', '''Gestion du multi-cloud'''],
        ['N3', '''Securite avancee''', '''Zero trust, WAF, DDoS protection, secrets management, audit continu.''', '''Securite cloud avancee'''],
        ['N3', '''Cloud governance''', '''Policies, guardrails, compliance automation, cost control, tagging strategies.''', '''Gouvernance cloud enterprise'''],
        ['N4', '''Cloud-native patterns''', '''Microservices, serverless, event-driven, service mesh, observabilite native.''', '''Architecture cloud-native'''],
        ['N4', '''FinOps''', '''Cost optimization, reserved instances, spot, budgeting, showback/chargeback.''', '''Optimisation financiere cloud'''],
        ['N4', '''SRE et Reliability''', '''SLO/SLI/SLA, error budgets, chaos engineering, incident management, toil reduction.''', '''Excellence operationnelle et fiabilite'''],
        ['N5', '''Enterprise cloud strategy''', '''Landing zones, multi-account, platform teams, developer experience, governance a l'echelle.''', '''Strategie cloud enterprise'''],
    ],
    'prereqs': [
        ['N0', '''Aucun prerequis technique''', '''Interet pour le cloud et les infrastructures'''],
        ['N1', '''Notions de reseau et systeme utiles''', '''Comprehension basique des architectures IT'''],
        ['N2', '''Services cloud fondamentaux, ligne de commande''', '''Architecture logicielle, DevOps basics'''],
        ['N3', '''IaC (Terraform), containers, architecture cloud''', '''Securite informatique, gouvernance IT'''],
        ['N4', '''Multi-cloud, securite avancee, gouvernance''', '''FinOps, SRE, management d'equipe'''],
        ['N5', '''Cloud-native, FinOps, SRE''', '''Strategie d'entreprise, leadership technique'''],
    ],
    'objectives': [
        ['N0', '''Comprendre les concepts et benefices du cloud computing pour les entreprises.''', '''Quiz de comprehension avec 80% de reussite'''],
        ['N1', '''Utiliser les services core de cloud (compute, storage, network, IAM) de maniere autonome.''', '''Deployer une infrastructure basique en autonomie'''],
        ['N2', '''Architecturer des solutions cloud avec IaC et containers.''', '''Projet Terraform + architecture HA'''],
        ['N3', '''Concevoir des architectures multi-cloud securisees avec gouvernance.''', '''Architecture multi-cloud documentee + policies'''],
        ['N4', '''Optimiser les architectures cloud-native avec FinOps et SRE.''', '''Projet cloud-native + rapport FinOps'''],
        ['N5', '''Definir et implementer une strategie cloud enterprise.''', '''Strategie complete + landing zone + governance'''],
    ],
    'docs': [
        ['Cours', 'N0', '''Introduction au cloud computing : modeles, acteurs, enjeux''', '''PDF interactif + video 45min'''],
        ['TP guide', 'N1', '''Exercices pratiques sur console cloud (AWS/Azure/GCP)''', '''Labs pratiques + screenshots'''],
        ['Reference', 'N1', '''Guide des services cloud fondamentaux''', '''PDF comparatif multi-cloud'''],
        ['Cours', 'N2', '''Terraform : de la theorie a la production''', '''PDF + code Terraform'''],
        ['TP guide', 'N2', '''Architecture cloud HA avec Terraform et Docker''', '''Notebook + code source'''],
        ['Cours', 'N3', '''Multi-cloud : strategies et implementation''', '''PDF + cas pratiques'''],
        ['Reference', 'N3', '''Guide de securite cloud avancee''', '''PDF + checklists'''],
        ['Cours', 'N4', '''Cloud-native architecture patterns''', '''PDF + diagrammes'''],
        ['Cours', 'N4', '''FinOps : optimiser les couts cloud''', '''PDF + tableaux comparatifs'''],
        ['Cours', 'N5', '''Strategie cloud enterprise : de la theorie a la mise en oeuvre''', '''PDF + templates'''],
    ],
    'exercises': [
        ['N1', '''Deploiement d'une VM avec securite groupe et stockage''', '''2 heures''', '''Compute, storage, IAM'''],
        ['N1', '''Configuration reseau VPC avec sous-reseaux publics/prives''', '''3 heures''', '''Networking, security groups'''],
        ['N2', '''Infrastructure as Code avec Terraform''', '''3 heures''', '''IaC, state management'''],
        ['N2', '''Deploiement containerise avec orchestration basique''', '''2 heures''', '''Docker, Kubernetes basics'''],
        ['N3', '''Architecture multi-region avec disaster recovery''', '''4 heures''', '''HA, DR, multi-region'''],
        ['N3', '''Implementation de policies de gouvernance cloud''', '''2 heures''', '''Governance, compliance, policies'''],
        ['N4', '''Optimisation des couts cloud avec analyse FinOps''', '''3 heures''', '''Cost analysis, reserved instances'''],
        ['N4', '''Chaos engineering sur infrastructure cloud''', '''3 heures''', '''Reliability, resilience testing'''],
        ['N5', '''Design de landing zone enterprise multi-account''', '''4 heures''', '''Landing zone, Organizations'''],
        ['N5', '''Presentation de strategie cloud a la direction''', '''1.5 heures''', '''Communication, business cases'''],
    ],
    'miniprojects': [
        ['N2', '''Infrastructure HA avec Terraform''', '''Deployer une infrastructure haute disponibilite avec load balancer, auto-scaling et base de donneesManaged.''', '''Terraform, AWS/Azure, Linux'''],
        ['N3', '''Multi-cloud deployment''', '''Implementer une architecture deployee sur deux fournisseurs cloud avec abstraction et failover.''', '''Terraform, AWS, Azure, GCP'''],
        ['N4', '''Cloud-native microservices''', '''Architecturer et deployer une application microservices avec service mesh et observabilite native.''', '''K8s, Istio, Prometheus, Grafana'''],
        ['N5', '''Enterprise landing zone''', '''Concevoir une landing zone multi-account avec governance, securite et self-service pour les equipes.''', '''Terraform, Organizations, Policies'''],
    ],
    'final_project': '''<b>Infrastructure Multi-Cloud Resiliente</b> - Architecturer et deployer une infrastructure multi-cloud resilient avec Infrastructure as Code, monitoring complet, securite multicouche, et documentation operationnelle. Le projet doit demontrer la capacite a concevoir des architectures hautement disponibles, a gerer le cout et la governance, et a operer en production avec des procedures eprouvees.''',
    'final_project_details': [
        ['Architecture', '''Diagrammes multi-cloud avec haute disponibilite, DR et failover automatique'''],
        ['IaC', '''Code Terraform modulaire avec modules reutilisables et state remote'''],
        ['Securite', '''Zero trust, chiffrement, WAF, audit logs, compliance checks'''],
        ['Monitoring', '''Observabilite complete : metriques, logs, traces, alerting'''],
        ['FinOps', '''Analyse de couts, recommandations, budgeting, showback'''],
        ['Documentation', '''Runbooks, ADR, capacity planning, disaster recovery procedures'''],
    ],
    'production': [
        ['Deploiement', '''Blue/green et canary deployments avec rollback automatique''', '''Terraform, ArgoCD, Flux'''],
        ['Monitoring', '''Supervision infrastructure avec alerting proactif et dashboards''', '''Prometheus, Grafana, Datadog'''],
        ['Scaling', '''Auto-scaling horizontal et vertical avec policies optimisees''', '''K8s HPA/VPA, cloud auto-scaling'''],
        ['Securite', '''Rotation des secrets, vulnerability scanning, compliance continue''', '''Vault, Snyk, cloud security tools'''],
        ['DR', '''Procedure de disaster recovery testee et documentee''', '''Backups, replication, failover'''],
    ],
    'industrial': [
        ['GitOps', '''Gestion de l'infrastructure via Git avec review et validation automatique.''', '''ArgoCD, Flux, Terraform Cloud'''],
        ['Policy as Code', '''Policies de gouvernance et securite codifiees et appliquees automatiquement.''', '''OPA, Sentinel, Cloud Custodian'''],
        ['Cloud guardrails', '''Guardrails automatiques pour prevenir les configurations non conformes.''', '''AWS Config, Azure Policy, GCP Org Policies'''],
        ['Compliance automation', '''Audits de conformite automatises avec rapports et remediation.''', '''AWS Audit Manager, Azure Compliance'''],
        ['Cost governance', '''Processus FinOps industrialise avec tagging, allocation et optimisation.''', '''CloudHealth, Kubecost, native tools'''],
    ],
    'mission': [
        ['Architecture cloud', '''Capacite a concevoir des architectures cloud adaptees aux exigences du client.''', '''N3-N5'''],
        ['IaC et automatisation', '''Maitrise de Terraform et des pratiques d'automatisation infrastructure.''', '''N2-N4'''],
        ['Securite cloud', '''Implementation de strategies de securite multicouche en environnement cloud.''', '''N3-N5'''],
        ['FinOps', '''Optimisation des couts et gestion financiere du cloud.''', '''N3-N5'''],
        ['Gouvernance', '''Mise en place de gouvernance et compliance a l'echelle enterprise.''', '''N4-N5'''],
    ],
    'interview': [
        ['Expliquez le Well-Architected Framework et ses piliers.''', '''Decrire les 5 piliers avec exemples concrets et comment les appliquer.''', '''N3-N5'''],
        ['Comment concevez-vous une architecture multi-region haute disponibilite ?', '''Patterns active-active, RPO/RTO, data replication, DNS failover.''', '''N4-N5'''],
        ['Quelles strategies d\'optimisation des couts cloud connaissez-vous ?', '''Reserved instances, spot, right-sizing, scheduling, architecture optimization.''', '''N3-N4'''],
        ['Comment gerer un incident majeur en production ?', '''Processus de communication, investigation, remediation, post-mortem.''', '''N4-N5'''],
        ['Quelles sont les bonnes pratiques de securite cloud ?', '''Least privilege, encryption, network segmentation, monitoring, compliance.''', '''N3-N5'''],
    ],
    'deliverables': [
        ['Architecture cloud complete', '''Document d'architecture avec diagrammes et justifications techniques.''', '''PDF + diagrammes'''],
        ['Infrastructure as Code', '''Code Terraform modulaire, testable et documente.''', '''Code + documentation'''],
        ['Rapport de securite', '''Audit de securite complet avec recommandations prioritisees.''', '''PDF + checklists'''],
        ['Rapport FinOps', '''Analyse de couts avec recommandations et plan d'optimisation.''', '''PDF + dashboards'''],
        ['Runbooks operationnels', '''Procedures d'exploitation, DR et incident response.''', '''Wiki + PDF'''],
    ],
}

# ─────────────────────────────────────────────────────────
# 3. DEVOPS / PLATFORM ENGINEER
# ─────────────────────────────────────────────────────────
DOMAINS['DevOps / Platform Engineer'] = {
    'intro': '''Le parcours DevOps et Platform Engineer forme les professionnels de la culture DevOps jusqu'a la conception de plateformes developpeurs internes (IDP). Ce chemin couvre l'automatisation, le CI/CD, les containers, l'orchestration et la construction de plateformes qui accelerent les equipes de developpement.''',
    'overview': [
        ['N0', '3 heures', '''Decouvrir la culture DevOps, les principes fondateurs et les enjeux organisationnels.'''],
        ['N1', '25 heures', '''Maitriser Linux, Git et les fondamentaux du CI/CD pour automatiser les deploiements.'''],
        ['N2', '50 heures', '''Implementer Docker, Kubernetes et Terraform pour les infrastructures modernes.'''],
        ['N3', '70 heures', '''Construire des plateformes avec observabilite, securite et golden paths.'''],
        ['N4', '90 heures', '''Concevoir des Internal Developer Platforms avec self-service et governance.'''],
        ['N5', '120 heures', '''Diriger la strategie plateforme et incubation d'equipes platform engineering.'''],
    ],
    'modules': [
        ['N0', '''Culture DevOps''', '''Historique, principes CAMS, DevOps vs SRE vs Platform Engineering, organisation et communication.''', '''Comprehension de la culture DevOps'''],
        ['N1', '''Linux administration''', '''Shell, processus, reseau, systemd, permissions, troubleshooting systeme.''', '''Administration Linux de base'''],
        ['N1', '''Git et branching strategies''', '''Git workflows, merge vs rebase, GitFlow, Trunk-Based Development, code review.''', '''Versionning et collaboration Git'''],
        ['N1', '''CI/CD fondamentaux''', '''Pipelines CI/CD, Jenkins/GitHub Actions/GitLab CI, artifacts, tests automatises.''', '''Automatisation du build et deploiement'''],
        ['N2', '''Docker et containers''', '''Images, Dockerfiles, multi-stage builds, registries, securite des containers.''', '''Containerisation d'applications'''],
        ['N2', '''Kubernetes''', '''Pods, deployments, services, ingress, configmaps, secrets, RBAC, Helm.''', '''Orchestration de containers'''],
        ['N2', '''Infrastructure as Code''', '''Terraform avance, Pulumi, modules, state, workspaces, testing IaC.''', '''Automatisation infrastructure avancee'''],
        ['N3', '''Observabilite''', '''Metrics, logs, traces, Prometheus, Grafana, OpenTelemetry, alerting, SLO/SLI.''', '''Observabilite et monitoring avance'''],
        ['N3', '''DevSecOps''', '''Security scanning, SAST/DAST, secrets management, compliance as code, threat modeling.''', '''Securite integree au pipeline'''],
        ['N3', '''Platform engineering''', '''Principes, API platform, golden paths, developer experience, documentation.''', '''Conception de plateformes developpeur'''],
        ['N4', '''Internal Developer Platform''', '''Backstage, Crossplane, ArgoCD, self-service, templates, abstractions.''', '''Construction d'IDP complet'''],
        ['N4', '''SRE practices''', '''Error budgets, SLO framework, toil reduction, incident management, post-mortems.''', '''Pratiques SRE en production'''],
        ['N4', '''GitOps''', '''Principes, ArgoCD, Flux, reconciliation loop, declarative infrastructure.''', '''GitOps pour la gestion d'infrastructure'''],
        ['N5', '''Chaos engineering''', '''Principes, Chaos Monkey, Litmus, game days, resilience engineering.''', '''Amelioration continue de la resilience'''],
    ],
    'prereqs': [
        ['N0', '''Aucun prerequis technique''', '''Interet pour l'automatisation et la collaboration'''],
        ['N1', '''Notions de programmation utiles''', '''Comprehension du cycle de developpement logiciel'''],
        ['N2', '''Linux, Git, CI/CD basiques''', '''Architecture logicielle, principes de securite'''],
        ['N3', '''Docker, K8s, Terraform''', '''Monitoring, securite applicative, culture DevOps avancee'''],
        ['N4', '''Platform engineering, SRE, observabilite''', '''Management de produit, developer experience'''],
        ['N5', '''IDP, GitOps, chaos engineering''', '''Leadership technique, strategie d'organisation'''],
    ],
    'objectives': [
        ['N0', '''Comprendre la culture DevOps et ses benefices pour les organisations.''', '''Quiz de comprehension avec 80% de reussite'''],
        ['N1', '''Automatiser des processus avec Git, CI/CD et Linux.''', '''Pipeline CI/CD fonctionnel avec tests'''],
        ['N2', '''Deployer des applications containerisees avec orchestration et IaC.''', '''Application K8s + infrastructure Terraform'''],
        ['N3', '''Construire une plateforme avec observabilite, securite et golden paths.''', '''Plateforme avec monitoring + securite + docs'''],
        ['N4', '''Concevoir un IDP complet avec self-service et governance.''', '''IDP fonctionnel avec catalog et templates'''],
        ['N5', '''Definir la strategie plateforme et incubation d'equipes.''', '''Strategie complete + roadmap + metrics'''],
    ],
    'docs': [
        ['Cours', 'N0', '''Introduction a la culture DevOps : principes et pratiques''', '''PDF interactif + video 45min'''],
        ['TP guide', 'N1', '''Exercices Linux et Git avec corrections detaillees''', '''Labs + scripts'''],
        ['Reference', 'N1', '''Guide CI/CD : Jenkins, GitHub Actions, GitLab CI''', '''PDF comparatif + exemples'''],
        ['Cours', 'N2', '''Docker et Kubernetes : de la theorie a la production''', '''PDF + YAML exemples'''],
        ['TP guide', 'N2', '''Infrastructure as Code avec Terraform''', '''Notebook + code Terraform'''],
        ['Cours', 'N3', '''Observabilite : metrics, logs, traces et alerting''', '''PDF + dashboards exemples'''],
        ['Reference', 'N3', '''Guide DevSecOps : securiser le pipeline logiciel''', '''PDF + checklists'''],
        ['Cours', 'N4', '''Internal Developer Platform : conception et implementation''', '''PDF + architecture'''],
        ['Cours', 'N4', '''GitOps et reconciliation declarative''', '''PDF + workflows'''],
        ['Cours', 'N5', '''Strategie platform engineering : incubation et gouvernance''', '''PDF + templates'''],
    ],
    'exercises': [
        ['N1', '''Pipeline CI/CD avec tests et deploiement automatique''', '''3 heures''', '''CI/CD, GitHub Actions, tests'''],
        ['N1', '''Administration Linux : users, permissions, services''', '''2 heures''', '''Linux, systemd, securite'''],
        ['N2', '''Dockerisation d'une application multi-services''', '''3 heures''', '''Docker, multi-stage, compose'''],
        ['N2', '''Deploiement Kubernetes avec Helm et RBAC''', '''3 heures''', '''K8s, Helm, securite'''],
        ['N3', '''Stack observabilite complete Prometheus + Grafana + Loki''', '''4 heures''', '''Monitoring, alerting, dashboards'''],
        ['N3', '''Pipeline DevSecOps avec scanning et compliance''', '''3 heures''', '''SAST, DAST, secrets scanning'''],
        ['N4', '''Template Backstage pour service onboarding''', '''3 heures''', '''IDP, Backstage, developer portal'''],
        ['N4', '''GitOps deployment avec ArgoCD et reconciliation''', '''2 heures''', '''GitOps, ArgoCD, declarative infra'''],
        ['N5', '''Game day chaos engineering avec scenario d'incident''', '''4 heures''', '''Chaos engineering, resilience'''],
        ['N5', '''Presentation de strategie plateforme a la DSI''', '''1.5 heures''', '''Communication, business case'''],
    ],
    'miniprojects': [
        ['N2', '''Microservices sur Kubernetes''', '''Deployer une application microservices complete sur K8s avec Helm, monitoring et auto-scaling.''', '''K8s, Helm, Docker, Prometheus'''],
        ['N3', '''Plateforme CI/CD securisee''', '''Construire une plateforme CI/CD avec scanning securite, tests automatises et deploiement progressif.''', '''GitHub Actions, Trivy, Snyk'''],
        ['N4', '''Internal Developer Platform v1''', '''Implementer un IDP avec Backstage, templates de services et golden paths documentes.''', '''Backstage, ArgoCD, Crossplane'''],
        ['N5', '''Plateforme resiliente''', '''Concevoir et tester une plateforme avec chaos engineering, SLO framework et incident response.''', '''Litmus, SLO framework, runbooks'''],
    ],
    'final_project': '''<b>Internal Developer Platform Complete</b> - Construire une Internal Developer Platform complete avec self-service pour les developpeurs, golden paths documentes, observabilite integree, securite automatisée et governance. La plateforme doit permettre le deploiement autonome de services, fournir des templates et abstractions, et integrer le monitoring, l'alerting et la compliance de maniere transparente pour les utilisateurs.''',
    'final_project_details': [
        ['Self-service', '''Portail developpeur avec creation de services, bases de donnees et infrastructure en self-service'''],
        ['Golden paths', '''Templates et documentation pour les parcours types de creation et deploiement de services'''],
        ['Observabilite', '''Stack monitoring integree avec dashboards, alertes et SLO automatiques par service'''],
        ['Securite', '''Scanning automatique, policies de securite, secrets management et compliance checks'''],
        ['Governance', '''Cout par service, resource quotas, access policies et audit trails'''],
        ['Documentation', '''Documentation auto-generee, API reference, runbooks et onboarding guide'''],
    ],
    'production': [
        ['Deploiement', '''Progressive delivery avec canary et feature flags, rollback automatique''', '''ArgoCD, Flagger, LaunchDarkly'''],
        ['Monitoring', '''Dashboards par service, alerting intelligent, SLO tracking''', '''Prometheus, Grafana, PagerDuty'''],
        ['Scaling', '''Auto-scaling optimise, resource management, capacity planning''', '''K8s HPA/VPA, cluster autoscaler'''],
        ['Securite', '''Rotation secrets, vulnerability scanning continu, network policies''', '''Vault, Trivy, OPA'''],
        ['Incidents', '''Processus d'incident, escalation, post-mortem et remediation''', '''Incident.io, Jira, Confluence'''],
    ],
    'industrial': [
        ['Platform metrics', '''Mesure de l'adoption, de la satisfaction developpeur et de l'impact sur la velocite.''', '''DORA metrics, developer surveys'''],
        ['Developer experience', '''Enquetes regulieres, feedback loops et amelioration continue de la plateforme.''', '''DX surveys, NPS, feedback tools'''],
        ['Automated documentation', '''Documentation technique generee depuis le code et les configurations.''', '''Backstage, MkDocs, Swagger'''],
        ['Service catalog', '''Catalogue de services avec metadata, owners, SLO et dependances.''', '''Backstage, custom catalog'''],
        ['Compliance as Code', '''Policies de compliance encodees et verifiees automatiquement dans le pipeline.''', '''OPA, Kyverno, cloud policies'''],
    ],
    'mission': [
        ['CI/CD et automatisation', '''Conception et mise en oeuvre de pipelines CI/CD robustes et performants.''', '''N2-N4'''],
        ['Containers et orchestration', '''Expertise Docker et Kubernetes pour le deploiement d'applications.''', '''N2-N5'''],
        ['Observabilite', '''Implementation de stacks de monitoring et alerting completes.''', '''N3-N5'''],
        ['Platform engineering', '''Conception de plateformes developpeur avec self-service et governance.''', '''N4-N5'''],
        ['Communication', '''Capacite a vulgariser les concepts techniques et a convaincre les stakeholders.''', '''N3-N5'''],
    ],
    'interview': [
        ['Comment concevez-vous un pipeline CI/CD pour une application microservices ?', '''Decouper par service, paralleliser, gerer les dependances et les environnements.''', '''N3-N5'''],
        ['Expliquez l\'architecture Kubernetes et ses composants.''', '''Control plane, data plane, etcd, scheduler, kubelet, CNI.''', '''N2-N4'''],
        ['Quel est le modele d\'equipes platform et comment l\'implementer ?', '''Team Topologies, cognitive load, API as product, SLA plateforme.''', '''N4-N5'''],
        ['Comment gerer un incident de production majeur ?', '''Communication, investigation, mitigation, post-mortem, remediation.''', '''N3-N5'''],
        ['Quelles metriques DORA suivez-vous et pourquoi ?', '''Deployment frequency, lead time, MTTR, change failure rate.''', '''N3-N5'''],
    ],
    'deliverables': [
        ['IDP fonctionnel', '''Plateforme developpeur avec self-service, templates et documentation.''', '''Code + portail live'''],
        ['Architecture plateforme', '''Document d'architecture avec composants, flux et decisions.''', '''PDF + diagrammes'''],
        ['Stack observabilite', '''Dashboards, alertes et SLO configures et documentes.''', '''Config + documentation'''],
        ['Rapport DevSecOps', '''Audit securite du pipeline avec recommandations.''', '''PDF + checklists'''],
        ['Runbooks et procedures', '''Documentation operationnelle pour la plateforme.''', '''Wiki + PDF'''],
    ],
}

# ─────────────────────────────────────────────────────────
# 4. BI / ANALYTICS ENGINEER
# ─────────────────────────────────────────────────────────
DOMAINS['BI / Analytics Engineer'] = {
    'intro': '''Le parcours BI et Analytics Engineer forme les professionnels de l'analyse de donnees basique jusqu'a la maitrise de l'architecture analytics enterprise. Ce chemin integre les competences de modelisation, de transformation dbt, de visualisation et de gouvernance pour construire des plateformes analytics robustes et utilisables.''',
    'overview': [
        ['N0', '3 heures', '''Decouvrir l'analytics engineering et les differents roles de la chaine analytique.'''],
        ['N1', '20 heures', '''Maitriser SQL analytique et les bases de la visualisation de donnees.'''],
        ['N2', '40 heures', '''Modeliser des donnees dimensionnelles et implementer des transformations dbt.'''],
        ['N3', '60 heures', '''Construire des architectures analytics engineering avec qualite et gouvernance.'''],
        ['N4', '80 heures', '''Architecturer des plateformes BI avec semantic layer et self-service.'''],
        ['N5', '100 heures', '''Diriger la strategie analytics et coacher des equipes data.'''],
    ],
    'modules': [
        ['N0', '''Fondamentaux analytics''', '''Ecosysteme data, roles (analyst, engineer, scientist), cycle de vie analytique, outils du marche.''', '''Comprehension de l'ecosysteme analytics'''],
        ['N1', '''SQL analytique''', '''Agregats, window functions, CTE, optimisation de requetes analytiques, dialectes SQL.''', '''Requetes SQL analytiques avancees'''],
        ['N1', '''Visualisation de donnees''', '''Principes de visualisation, Tableau/Power BI/Looker, dashboards, storytelling.''', '''Creation de dashboards et visualisations'''],
        ['N2', '''Data modeling dimensionnel''', '''Kimball, schema en etoile, faits et dimensions, slowly changing dimensions.''', '''Modelisation dimensionnelle'''],
        ['N2', '''dbt fundamentals''', '''Modeles, sources, tests, documentation, ref, macros basiques, CLI.''', '''Transformations dbt de base'''],
        ['N2', '''Data quality basics''', '''Profiling, tests dbt, Great Expectations, validation, anomalies.''', '''Assurance qualite des donnees analytiques'''],
        ['N3', '''dbt advanced''', '''Macros avancees, packages, snapshots, incremental models, dbt Mesh.''', '''Transformations dbt avancees'''],
        ['N3', '''BI architecture''', '''Architecture analytics end-to-end, choix technologiques, performance, scaling.''', '''Conception d'architecture BI'''],
        ['N3', '''Gouvernance analytics''', '''Definitions standardisees, KPI framework, data contracts, ownership.''', '''Gouvernance et qualite analytics'''],
        ['N4', '''Semantic layer''', '''Couche semantique, metrics layer, Looker LookML, dbt Semantic Layer, AtScale.''', '''Implementation de semantic layer'''],
        ['N4', '''Self-service BI''', '''Modele self-service, certification de datasets, data products, portail analytics.''', '''Plateforme BI self-service'''],
        ['N4', '''Analytics engineering patterns''', '''Design patterns, anti-patterns, performance tuning, cost optimization.''', '''Patterns d'engineering analytics'''],
        ['N4', '''Storytelling data''', '''Narration avec la donnee, presentations impactantes, communication aux decideurs.''', '''Communication et storytelling data'''],
        ['N5', '''Lead analytics architect''', '''Strategie analytics, roadmap, team building, stakeholder management, influence.''', '''Leadership en architecture analytics'''],
    ],
    'prereqs': [
        ['N0', '''Aucun prerequis technique''', '''Curiosite pour la donnee et les tableaux de bord'''],
        ['N1', '''Notions de bases de donnees utiles''', '''Comprehension basique des metiers et KPI'''],
        ['N2', '''SQL intermediaire, bases de visualisation''', '''Connaissance des processus metier et KPI'''],
        ['N3', '''Data modeling, dbt basics, SQL avance''', '''Architecture logicielle, gouvernance de donnees'''],
        ['N4', '''Architecture BI, semantic layer, gouvernance''', '''Management, communication avancee'''],
        ['N5', '''Self-service BI, patterns avancees''', '''Strategie d'entreprise, leadership d'equipe'''],
    ],
    'objectives': [
        ['N0', '''Comprendre l'ecosysteme analytics et les roles associes.''', '''Quiz de comprehension avec 80% de reussite'''],
        ['N1', '''Ecrire des requetes analytiques et creer des visualisations.''', '''Dashboard fonctionnel + 10 requetes SQL'''],
        ['N2', '''Modeliser en dimensionnel et transformer avec dbt.''', '''Projet dbt complet avec schema en etoile'''],
        ['N3', '''Construire une architecture analytics avec qualite et gouvernance.''', '''Plateforme analytics + data quality framework'''],
        ['N4', '''Architecturer une plateforme BI self-service avec semantic layer.''', '''Semantic layer + self-service portal'''],
        ['N5', '''Definir la strategie analytics et mentorer les equipes.''', '''Strategie analytics documentee + coaching'''],
    ],
    'docs': [
        ['Cours', 'N0', '''Introduction a l'analytics engineering : roles et ecosysteme''', '''PDF + video 30min'''],
        ['TP guide', 'N1', '''Exercices SQL analytiques avec window functions et CTE''', '''Notebook Jupyter'''],
        ['Cours', 'N1', '''Principes de visualisation et creation de dashboards''', '''PDF + exemples Tableau/Power BI'''],
        ['Cours', 'N2', '''Data modeling dimensionnel selon la methode Kimball''', '''PDF + schemas dimensionnels'''],
        ['TP guide', 'N2', '''Atelier dbt : modeles, tests et documentation''', '''Notebook + projet dbt'''],
        ['Cours', 'N3', '''Architecture analytics : du data warehouse au dashboard''', '''PDF + diagrammes d'architecture'''],
        ['Reference', 'N3', '''Guide de gouvernance analytics et data quality''', '''PDF + framework'''],
        ['Cours', 'N4', '''Semantic layer : theorie et implementation''', '''PDF + code LookML/dbt'''],
        ['Cours', 'N4', '''Self-service BI : modeles et bonnes pratiques''', '''PDF + templates'''],
        ['Cours', 'N5', '''Strategie analytics : vision, roadmap et execution''', '''PDF + plan type'''],
    ],
    'exercises': [
        ['N1', '''Requetes analytiques avec window functions sur ventes''', '''2 heures''', '''SQL analytique, CTE, window functions'''],
        ['N1', '''Dashboard Tableau/Power BI sur donnees e-commerce''', '''3 heures''', '''Visualisation, storytelling'''],
        ['N2', '''Modelisation dimensionnelle d'un domaine metier''', '''3 heures''', '''Star schema, SCD, surrogate keys'''],
        ['N2', '''Projet dbt avec modeles et tests basiques''', '''3 heures''', '''dbt models, tests, docs'''],
        ['N3', '''Implementation de tests de qualite avances avec dbt''', '''2 heures''', '''Data quality, dbt tests, Great Expectations'''],
        ['N3', '''Architecture analytics pour un cas retail''', '''3 heures''', '''Architecture design, tech choices'''],
        ['N4', '''Semantic layer avec dbt et Looker''', '''3 heures''', '''Semantic modeling, metrics layer'''],
        ['N4', '''Conception d'un portail self-service BI''', '''4 heures''', '''Self-service, data products, certification'''],
        ['N5', '''Roadmap strategie analytics pour une entreprise''', '''3 heures''', '''Strategie, roadmap, stakeholder alignment'''],
        ['N5', '''Presentation de vision analytics a la direction''', '''1.5 heures''', '''Storytelling, communication executive'''],
    ],
    'miniprojects': [
        ['N2', '''Data warehouse retail avec dbt''', '''Implementer un data warehouse pour le retail avec modelisation Kimball, transformations dbt et dashboards.''', '''dbt, Snowflake, Tableau/Looker'''],
        ['N3', '''Plateforme analytics avec gouvernance''', '''Construire une plateforme analytics avec data quality, definitions standardisees et documentation.''', '''dbt, Great Expectations, data catalog'''],
        ['N4', '''Self-service analytics portal''', '''Creer un portail self-service avec datasets certifies, semantic layer et visualisations partagees.''', '''Looker, dbt Semantic Layer, AtScale'''],
        ['N5', '''Strategie analytics enterprise''', '''Elaborer une strategie analytics complete avec roadmap, KPI framework et plan d'equipes.''', '''Multi-outils, plan strategique'''],
    ],
    'final_project': '''<b>Plateforme Analytics Complete</b> - Construire une plateforme analytics de bout en bout avec un data warehouse modelise en etoile, des transformations dbt avec tests et documentation automatises, des dashboards Tableau ou Looker avec gouvernance, et un framework de qualite des donnees. Le projet doit demontrer la maitrise de la modelisation, de la transformation, de la visualisation et de la gouvernance dans un contexte enterprise.''',
    'final_project_details': [
        ['Modelisation', '''Schema en etoile complet avec faits, dimensions, SCD et documentation'''],
        ['Transformation', '''Modeles dbt avec tests, incremental models, macros et documentation auto'''],
        ['Visualisation', '''Dashboards avec KPI, filtres, drill-down et gouvernance d'acces'''],
        ['Qualite', '''Framework de tests automatises avec alerting et data profiling'''],
        ['Gouvernance', '''Definitions standardisees, data catalog, ownership et data contracts'''],
        ['Documentation', '''Architecture, dictionnaire de donnees, runbooks et guide utilisateur'''],
    ],
    'production': [
        ['Deploiement', '''dbt Cloud jobs, dashboard publishing workflows, data refresh schedules''', '''dbt Cloud, Tableau Server, Looker'''],
        ['Monitoring', '''Data freshness checks, pipeline health, query performance''', '''dbt artifacts, custom monitoring'''],
        ['Qualite', '''Automated testing, anomaly detection, alerting on data drift''', '''Great Expectations, Monte Carlo'''],
        ['Scaling', '''Optimisation des requetes, partitioning, clustering, caching''', '''Snowflake optimization, Looker PDT'''],
        ['Documentation', '''Documentation auto-generee, data catalog, changelogs''', '''dbt docs, DataHub, Atlan'''],
    ],
    'industrial': [
        ['Analytics-as-code', '''Versionning des modeles, dashboards et transformations dans Git.''', '''dbt, Git, CI/CD analytics'''],
        ['Versioned dashboards', '''Gestion de versions des dashboards avec review et promotion.''', '''Tableau, Looker, versioning tools'''],
        ['Automated testing', '''Suite de tests automatises pour les modeles, les donnees et les dashboards.''', '''dbt tests, Great Expectations, Selenium'''],
        ['Data catalog integration', '''Integration du data catalog pour la decouverte et la documentation automatique.''', '''DataHub, Atlan, Alation'''],
        ['KPI framework', '''Framework de KPI standardise avec definitions, calculs et ownership.''', '''dbt Semantic Layer, metrics platform'''],
    ],
    'mission': [
        ['Data modeling', '''Competence en modelisation dimensionnelle et conception de data warehouses.''', '''N2-N4'''],
        ['Transformations dbt', '''Maitrise des transformations SQL avec dbt et des bonnes pratiques.''', '''N2-N5'''],
        ['Visualisation et storytelling', '''Capacite a creer des visualisations impactantes et a narrer avec la donnee.''', '''N1-N4'''],
        ['Architecture analytics', '''Conception d'architectures analytics scalables et performantes.''', '''N3-N5'''],
        ['Gouvernance et qualite', '''Implementation de frameworks de gouvernance et de qualite des donnees.''', '''N3-N5'''],
    ],
    'interview': [
        ['Kimball vs Inmon : quelles differences et quand utiliser chaque approche ?', '''Kimball bottom-up oriente business, Inmon top-up oriente integration. Cas d'usage et trade-offs.''', '''N3-N5'''],
        ['Comment structurez-vous un projet dbt a l\'echelle ?', '''Structure en couches (staging, intermediate, marts), conventions, packages et dbt Mesh.''', '''N3-N5'''],
        ['Comment concevez-vous des KPI efficaces pour une entreprise ?', '''Framework SMART, alignement strategique, data sources, definitions et governance.''', '''N3-N5'''],
        ['Comment gerer les conflits de definitions entre equipes ?', '''Data contracts, governance council, ownership clarifie, semantic layer unique.''', '''N4-N5'''],
        ['Quelle est votre approche pour le self-service BI ?', '''Certification des datasets, couches semantiques, templates, formation et guardrails.''', '''N4-N5'''],
    ],
    'deliverables': [
        ['Data warehouse modele', '''Schema dimensionnel complet avec documentation et lineage.''', '''SQL + schemas + docs'''],
        ['Projet dbt complet', '''Transformations avec tests, documentation et CI/CD configures.''', '''Code dbt + documentation'''],
        ['Dashboards gouvernes', '''Dashboards avec KPI, filtres et gouvernance d'acces documentee.''', '''Dashboards + guide utilisateur'''],
        ['Rapport de qualite', '''Framework de data quality avec metriques et plan d'amelioration.''', '''PDF + dashboards monitoring'''],
        ['Architecture analytics', '''Document d'architecture avec choix technologiques et roadmap.''', '''PDF + diagrammes'''],
    ],
}

# ─────────────────────────────────────────────────────────
# 5. SQL
# ─────────────────────────────────────────────────────────
DOMAINS['SQL'] = {
    'intro': '''Le parcours SQL couvre de la decouverte des bases de donnees relationnelles jusqu'a la maitrise experte du tuning et de l'architecture de bases de donnees. Ce chemin forme des professionnels capables d'ecrire des requetes complexes, d'optimiser les performances et de concevoir des schemas de base de donnees robustes pour des applications critiques.''',
    'overview': [
        ['N0', '2 heures', '''Decouvrir les bases de donnees relationnelles et le langage SQL.'''],
        ['N1', '15 heures', '''Maitriser SELECT, filtres, jointures et manipulations de donnees fondamentales.'''],
        ['N2', '30 heures', '''Implementer des agregations, sous-requetes et CTE pour des analyses avancees.'''],
        ['N3', '50 heures', '''Maitriser les window functions, l'optimisation et les index pour la performance.'''],
        ['N4', '70 heures', '''Implementer des procedures stockees, tuning avance et architecture physique.'''],
        ['N5', '90 heures', '''Maitriser l'architecture de bases de donnees et le lead technique DBA.'''],
    ],
    'modules': [
        ['N0', '''Introduction aux BDR''', '''Bases de donnees relationnelles, tables, lignes, colonnes, cles primaires et etrangères, schema.''', '''Comprehension des BDR et du role de SQL'''],
        ['N1', '''SELECT et filtres''', '''Requetes SELECT, WHERE, ORDER BY, LIMIT, DISTINCT, operateurs logiques et patterns LIKE.''', '''Extraction et filtrage de donnees'''],
        ['N1', '''Jointures''', '''INNER JOIN, LEFT/RIGHT/FULL OUTER JOIN, CROSS JOIN, self-join, conditions de jointure.''', '''Combinaison de donnees de plusieurs tables'''],
        ['N1', '''DML et DDL''', '''INSERT, UPDATE, DELETE, CREATE TABLE, ALTER TABLE, DROP, contraintes.''', '''Manipulation et definition de donnees'''],
        ['N2', '''Agregations et GROUP BY''', '''COUNT, SUM, AVG, MIN, MAX, GROUP BY, HAVING, filtres sur agregats.''', '''Analyses statistiques et agregations'''],
        ['N2', '''Sous-requetes et CTE''', '''Sous-requetes correlées, CTE (WITH), recursive CTE, optimisation de la lisibilite.''', '''Requetes complexes lisibles et performantes'''],
        ['N2', '''Types de donnees avancees''', '''JSON/JSONB, ARRAY, dates, intervals, geometries, types specifiques par SGBD.''', '''Manipulation de types de donnees avances'''],
        ['N3', '''Window functions''', '''ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD, SUM/AVG OVER, PARTITION BY, frames.''', '''Analyses fenetrees et calculs avances'''],
        ['N3', '''Optimisation et indexes''', '''Plan d'execution (EXPLAIN), types d'indexes, B-tree, hash, full-text, couverture.''', '''Analyse et optimisation de requetes'''],
        ['N3', '''Vues et vues materialisees''', '''CREATE VIEW, MATERIALIZED VIEW, refresh strategies, cas d'usage et performance.''', '''Abstraction et optimisation par vues'''],
        ['N4', '''Procedures stockees et fonctions''', '''PL/pgSQL, T-SQL, triggers, fonctions utilisateur, logique metier en BDD.''', '''Logique metier cote serveur de BDD'''],
        ['N4', '''Transactions et isolation''', '''ACID, niveaux d'isolation, deadlocks, verrous, optimistic/pessimistic locking.''', '''Gestion de la concurrence et coherence'''],
        ['N4', '''SQL dialectal''', '''Specificites PostgreSQL, MySQL, BigQuery, Snowflake, SQL Server, portabilite.''', '''Maitrise multi-SGBD et portabilite'''],
        ['N5', '''Architecture physique et tuning''', '''Partitionnement, sharding, replication, configuration SGBD, capacity planning.''', '''Architecture et optimisation physique BDD'''],
    ],
    'prereqs': [
        ['N0', '''Aucun prerequis technique''', '''Logique basique et curiosite pour les donnees'''],
        ['N1', '''Aucun prerequis technique''', '''Comprehension de la structure tabulaire'''],
        ['N2', '''SELECT, jointures, filtres SQL''', '''Notions de modelisation de donnees'''],
        ['N3', '''Agregations, sous-requetes, CTE''', '''Architecture applicative et performance'''],
        ['N4', '''Window functions, optimisation''', '''Architecture logicielle, principes ACID'''],
        ['N5', '''Procedures stockees, transactions''', '''Administration systeme, capacity planning'''],
    ],
    'objectives': [
        ['N0', '''Comprendre le role de SQL et les concepts des bases de donnees relationnelles.''', '''Quiz de comprehension avec 80% de reussite'''],
        ['N1', '''Ecrire des requetes SELECT avec filtres, jointures et manipulations DML/DDL.''', '''Completer 15 exercices SQL de base'''],
        ['N2', '''Creer des requetes analytiques avec agregations, CTE et types avances.''', '''Realiser un mini-projet analytique complet'''],
        ['N3', '''Optimiser des requetes avec window functions, indexes et vues materialisees.''', '''Optimisation de requetes avec benchmark'''],
        ['N4', '''Implementer de la logique metier avec procedures stockees et transactions.''', '''Projet avec logique BDD complete et ACID'''],
        ['N5', '''Architecturer des bases de donnees performantes et scalables.''', '''Projet d'architecture BDD avec partitioning'''],
    ],
    'docs': [
        ['Cours', 'N0', '''Introduction aux bases de donnees relationnelles et SQL''', '''PDF interactif + video 30min'''],
        ['TP guide', 'N1', '''Exercices SELECT, filtres et jointures avec corrections''', '''Notebook SQL interactif'''],
        ['Reference', 'N1', '''Aide-memoire SQL : syntaxe et exemples''', '''PDF reference rapide'''],
        ['Cours', 'N2', '''Agregations, sous-requetes et CTE avancees''', '''PDF + datasets d'exercice'''],
        ['TP guide', 'N2', '''Ateliers SQL analytiques sur cas reels''', '''Notebook + donnees'''],
        ['Cours', 'N3', '''Window functions : maitrise complete avec exercices''', '''PDF + 30 exercices'''],
        ['Cours', 'N3', '''Optimisation SQL : EXPLAIN, indexes et strategies''', '''PDF + plans d'execution'''],
        ['Cours', 'N4', '''Procedures stockees, triggers et transactions''', '''PDF + code PL/pgSQL'''],
        ['Reference', 'N4', '''Guide des dialectes SQL : PostgreSQL, MySQL, BigQuery, Snowflake''', '''PDF comparatif'''],
        ['Cours', 'N5', '''Architecture physique BDD : partitioning, sharding, replication''', '''PDF + schemas architecture'''],
    ],
    'exercises': [
        ['N1', '''Requetes SELECT avec filtres et tris sur base e-commerce''', '''1.5 heures''', '''SELECT, WHERE, ORDER BY'''],
        ['N1', '''Jointures multi-tables pour analyse de ventes''', '''2 heures''', '''INNER/LEFT/RIGHT JOIN'''],
        ['N2', '''Agregations et GROUP BY pour reporting commercial''', '''2 heures''', '''Agregations, HAVING, GROUP BY'''],
        ['N2', '''CTE et sous-requetes pour analyse client avancee''', '''2 heures''', '''CTE, sous-requetes corrélées'''],
        ['N3', '''Window functions pour classements et tendances''', '''2.5 heures''', '''ROW_NUMBER, LAG/LEAD, RANK'''],
        ['N3', '''Analyse EXPLAIN et creation d'indexes optimises''', '''2 heures''', '''EXPLAIN, B-tree, covering indexes'''],
        ['N4', '''Procedure stockee de calcul de commissions''', '''2.5 heures''', '''PL/pgSQL, triggers, fonctions'''],
        ['N4', '''Gestion de transactions et niveaux d'isolation''', '''2 heures''', '''ACID, isolation levels, deadlocks'''],
        ['N5', '''Partitionnement de table et benchmark de performance''', '''3 heures''', '''Partitioning, performance tuning'''],
        ['N5', '''Audit d'architecture BDD avec recommandations''', '''2 heures''', '''Architecture review, capacity planning'''],
    ],
    'miniprojects': [
        ['N2', '''Reporting analytics SQL''', '''Creer un ensemble de requetes analytiques pour un dashboard commercial avec CTE et agregats.''', '''PostgreSQL, dataset e-commerce'''],
        ['N3', '''Optimisation de requetes lentes''', '''Analyser et optimiser un ensemble de requetes lentes avec indexes, vues et rewrite.''', '''EXPLAIN, indexes, materialized views'''],
        ['N4', '''Base de donnees transactionnelle''', '''Implementer une BDD transactionnelle avec procedures stockees, triggers et ACID.''', '''PostgreSQL, PL/pgSQL, transactions'''],
        ['N5', '''Architecture BDD scalable''', '''Concevoir l'architecture physique d'une BDD pour une application a fort traffic avec partitionnement.''', '''Partitioning, sharding, replication'''],
    ],
    'final_project': '''<b>Schéma de Base de Données Complet Optimisé</b> - Concevoir un schema de base de donnees complet avec optimisation avancee, vues materialisees, procedures stockees, et monitoring des performances. Le projet doit couvrir la modelisation logique et physique, l'implementation de logique metier cote serveur, l'optimisation des requetes, et la mise en place d'un monitoring proactif des performances avec alerting.''',
    'final_project_details': [
        ['Modelisation', '''Schema complet avec normalisation, denormalisation strategique et documentation'''],
        ['Optimisation', '''Indexes, vues materialisees, partitioning et query tuning avec benchmarks'''],
        ['Logique metier', '''Procedures stockees, triggers et fonctions pour les regles de gestion'''],
        ['Transactions', '''Gestion de la concurrence avec niveaux d'isolation et gestion des deadlocks'''],
        ['Monitoring', '''Suivi des performances, slow queries, alerting et capacity planning'''],
        ['Documentation', '''Dictionnaire de donnees, ADR, runbooks et guide de tuning'''],
    ],
    'production': [
        ['Monitoring', '''Suivi des performances, slow query log, alerting sur seuils critiques''', '''pgStatStatements, Datadog, CloudWatch'''],
        ['Maintenance', '''VACUUM, ANALYZE, reindexation, statistiques, partition maintenance''', '''pg_cron, maintenance scripts'''],
        ['Connection pooling', '''Gestion des connexions, pooling, limites et configuration optimale''', '''PgBouncer, ProxySQL, connection limits'''],
        ['Backup et recovery', '''Strategie de sauvegarde, PITR, replication, test de restauration''', '''pg_basebackup, WAL archiving, Barman'''],
        ['Securite', '''RBAC, chiffrement, audit logs, row-level security, data masking''', '''PostgreSQL RLS, Vault, audit triggers'''],
    ],
    'industrial': [
        ['SQL linting', '''Analyse statique du code SQL pour detecter les anti-patterns et les erreurs.''', '''SQLFluff, SQLLint, custom rules'''],
        ['Query versioning', '''Versionning des requetes et procedures dans Git avec review process.''', '''Git, migration tools, Sqitch'''],
        ['Automated testing', '''Tests automatises pour les requetes, procedures et transformations SQL.''', '''pgTAP, dbt tests, custom framework'''],
        ['Schema documentation', '''Documentation automatique du schema et des dependances entre objets.''', '''SchemaSpy, dbdocs, PostgreSQL metadata'''],
        ['Performance baselines', '''Baselines de performance pour detecter les regressions et planifier la capacite.''', '''Benchmark scripts, monitoring dashboards'''],
    ],
    'mission': [
        ['SQL avance', '''Maitrise des requetes SQL complexes pour l'analyse et la transformation de donnees.''', '''N2-N5'''],
        ['Optimisation', '''Capacite a analyser et optimiser les performances des requetes et indexes.''', '''N3-N5'''],
        ['Modelisation BDD', '''Conception de schemas de bases de donnees performants et maintenables.''', '''N3-N5'''],
        ['Administration', '''Competence en administration, monitoring et maintenance des bases de donnees.''', '''N4-N5'''],
        ['Architecture', '''Capacite a architecturer des solutions BDD scalables et resilient.''', '''N5'''],
    ],
    'interview': [
        ['Comment optimisez-vous une requete SQL lente ?', '''Analyse EXPLAIN, indexes, rewrite, materialized views, denormalisation.''', '''N3-N5'''],
        ['Expliquez les differents types de jointures et quand les utiliser.''', '''INNER, LEFT, RIGHT, FULL, CROSS, self-join avec cas d'usage concrets.''', '''N1-N3'''],
        ['Quels sont les niveaux d\'isolation des transactions et leurs compromis ?', '''Read uncommitted a serializable, phenomenes evites, performance trade-offs.''', '''N4-N5'''],
        ['Comment concevez-vous un schema de base de donnees pour une application a fort traffic ?', '''Partitioning, sharding, read replicas, caching, denormalisation strategique.''', '''N4-N5'''],
        ['Quelle est la difference entre un index B-tree et un index hash ? Quand utiliser chacun ?''', '''Structure, cas d'usage (range vs equality), performance, limitations.''', '''N3-N4'''],
    ],
    'deliverables': [
        ['Schema BDD complet', '''Schema logique et physique avec documentation et DDL.''', '''SQL + diagrammes + docs'''],
        ['Suite de requetes optimisees', '''Requetes analytiques avec plans d'execution et benchmarks.''', '''SQL + rapports de performance'''],
        ['Procedures et triggers', '''Logique metier cote serveur avec tests et documentation.''', '''SQL + documentation + tests'''],
        ['''Rapport d'optimisation''', '''Audit de performance avec recommandations et plan d'action.''', '''PDF + dashboards monitoring'''],
        ['Architecture BDD', '''Document d'architecture avec capacity planning et DR strategy.''', '''PDF + diagrammes'''],
    ],
}

# ─────────────────────────────────────────────────────────
# 6. PYTHON
# ─────────────────────────────────────────────────────────
DOMAINS['Python'] = {
    'intro': '''Le parcours Python forme les apprenants de la decouverte du langage jusqu'a la maitrise de l'architecture logicielle en production. Ce chemin couvre les fondamentaux de la syntaxe, la programmation orientee objet, les API, les tests, le packaging, l'asynchrone et les patterns d'architecture pour devenir un developpeur Python expert et lead technique.''',
    'overview': [
        ['N0', '3 heures', '''Decouvrir le langage Python, son ecosysteme et ses cas d'usage en entreprise.'''],
        ['N1', '20 heures', '''Maitriser la syntaxe, les types de donnees et les fonctions Python.'''],
        ['N2', '40 heures', '''Implementer la POO, les modules et la gestion des fichiers.'''],
        ['N3', '60 heures', '''Developper des APIs, ecrire des tests et packager des applications.'''],
        ['N4', '80 heures', '''Maitriser la programmation asynchrone, l'optimisation et l'architecture.'''],
        ['N5', '100 heures', '''Devenir expert Python et lead developpeur en architecture logicielle.'''],
    ],
    'modules': [
        ['N0', '''Installation et environnement''', '''Installation Python, environnements virtuels, pip, IDE, premier programme.''', '''Configuration de l'environnement de developpement'''],
        ['N1', '''Syntaxe de base''', '''Variables, expressions, conditions, boucles, f-strings, formatage, PEP 8.''', '''Syntaxe Python fondamentale et conventions'''],
        ['N1', '''Types de donnees''', '''int, float, str, list, dict, tuple, set, comprehensions, slicing, unpacking.''', '''Manipulation des types de donnees natifs'''],
        ['N1', '''Fonctions et portee''', '''Def, args, kwargs, return, closures, lambda, scope LEGB, docstrings.''', '''Ecriture de fonctions Python idiomatiques'''],
        ['N2', '''Programmation orientee objet''', '''Classes, heritage, polymorphisme, encapsulation, dunder methods, ABC, dataclasses.''', '''Conception orientee objet en Python'''],
        ['N2', '''Modules et packages''', '''Imports, __init__.py, pip, virtualenv, requirements.txt, structure de projet.''', '''Organisation et distribution de code Python'''],
        ['N2', '''Gestion fichiers et I/O''', '''Open, read/write, CSV, JSON, context managers, pathlib, logging.''', '''Lecture/ecriture de fichiers et logging'''],
        ['N3', '''APIs et requests''', '''REST API, requests library, FastAPI basics, HTTP methods, authentification.''', '''Consommation et creation d'APIs REST'''],
        ['N3', '''Testing avec pytest''', '''Unit tests, fixtures, parametrize, mocking, coverage, TDD basics.''', '''Tests automatises et TDD en Python'''],
        ['N3', '''Packaging et distribution''', '''setup.py, pyproject.toml, Poetry, build, publish, entry points, CLI tools.''', '''Packaging et distribution de projets Python'''],
        ['N4', '''Programmation asynchrone''', '''asyncio, async/await, coroutines, event loop, aiohttp, concurrent programming.''', '''Programmation asynchrone et concurrente'''],
        ['N4', '''Optimisation de performance''', '''Profiling, cProfile, memory profiling, Cython, multiprocessing, generators.''', '''Optimisation des performances Python'''],
        ['N4', '''Design patterns Python''', '''Singleton, Factory, Observer, Strategy, Decorator, patterns idiomatiques Python.''', '''Application de design patterns en Python'''],
        ['N5', '''Architecture logicielle Python''', '''Clean Architecture, Hexagonal, DDD, coupling/cohesion, dependency injection.''', '''Architecture logicielle avancee en Python'''],
    ],
    'prereqs': [
        ['N0', '''Aucun prerequis technique''', '''Curiosite pour la programmation'''],
        ['N1', '''Notions de logique de programmation utiles''', '''Resolution de problemes basique'''],
        ['N2', '''Syntaxe Python, types, fonctions''', '''Conception logicielle basique'''],
        ['N3', '''POO, modules, fichiers, HTTP basics''', '''Architecture logicielle, principes de tests'''],
        ['N4', '''APIs, testing, packaging''', '''Architecture distribuee, performance systeme'''],
        ['N5', '''Async, performance, design patterns''', '''Leadership technique, communication avancee'''],
    ],
    'objectives': [
        ['N0', '''Comprendre le langage Python et son ecosysteme pour choisir les bons outils.''', '''Quiz de comprehension avec 80% de reussite'''],
        ['N1', '''Ecrire des scripts Python avec syntaxe, types et fonctions.''', '''Completer 10 exercices Python fondamentaux'''],
        ['N2', '''Concevoir des programmes orientes objet avec modules et fichiers.''', '''Mini-projet POO complet avec modules'''],
        ['N3', '''Developper une API avec tests complets et packaging.''', '''Projet API REST + pytest + packaging Poetry'''],
        ['N4', '''Optimiser les performances et architecturer des solutions async.''', '''Projet async + benchmark + architecture clean'''],
        ['N5', '''Conduire des projets Python en production en tant que lead dev.''', '''Projet production-ready avec architecture clean'''],
    ],
    'docs': [
        ['Cours', 'N0', '''Introduction a Python : langage, ecosysteme et carrières''', '''PDF + video 30min'''],
        ['TP guide', 'N1', '''Exercices Python : syntaxe, types et fonctions''', '''Notebook Jupyter'''],
        ['Reference', 'N1', '''Aide-memoire Python : syntaxe et builtins''', '''PDF reference rapide'''],
        ['Cours', 'N2', '''POO en Python : classes, heritage et design idiomatique''', '''PDF + code exemples'''],
        ['TP guide', 'N2', '''Atelier modules et gestion de projet Python''', '''Notebook + template projet'''],
        ['Cours', 'N3', '''APIs REST avec FastAPI : theorie et pratique''', '''PDF + code source'''],
        ['TP guide', 'N3', '''Tests automatises avec pytest : atelier TDD''', '''Notebook + projet a tester'''],
        ['Cours', 'N4', '''Programmation asynchrone Python : asyncio et au-dela''', '''PDF + code async'''],
        ['Cours', 'N4', '''Design patterns et architecture Python''', '''PDF + diagrammes UML'''],
        ['Cours', 'N5', '''Architecture logicielle Python : clean, hexagonal, DDD''', '''PDF + templates projets'''],
    ],
    'exercises': [
        ['N1', '''Scripts Python avec boucles et fonctions sur datasets''', '''2 heures''', '''Syntaxe, boucles, fonctions'''],
        ['N1', '''Manipulation de listes et dictionnaires avancee''', '''1.5 heures''', '''Comprehensions, unpacking, slicing'''],
        ['N2', '''Implementation de classes avec heritage et polymorphisme''', '''2.5 heures''', '''POO, dunder methods, ABC'''],
        ['N2', '''Projet modulaire avec fichiers CSV et JSON''', '''3 heures''', '''Modules, fichiers, logging'''],
        ['N3', '''API REST avec FastAPI et validation Pydantic''', '''3 heures''', '''FastAPI, Pydantic, HTTP methods'''],
        ['N3', '''Suite de tests pytest avec fixtures et mocking''', '''2.5 heures''', '''pytest, fixtures, coverage'''],
        ['N4', '''Service async avec asyncio et aiohttp''', '''3 heures''', '''async/await, event loop, aiohttp'''],
        ['N4', '''Profiling et optimisation de code Python lent''', '''2 heures''', '''cProfile, memory, generators, caching'''],
        ['N5', '''Refactoring vers une clean architecture Python''', '''4 heures''', '''Clean Architecture, DI, hexagonal'''],
        ['N5', '''Code review et presentation d'architecture Python''', '''1.5 heures''', '''Review, communication technique'''],
    ],
    'miniprojects': [
        ['N2', '''Application CLI de gestion de contacts''', '''Developper une application CLI avec POO, fichiers JSON et logging pour gerer un carnet de contacts.''', '''Python, JSON, argparse, logging'''],
        ['N3', '''API de gestion de taches avec tests''', '''Construire une API REST de gestion de taches avec FastAPI, tests pytest complets et documentation.''', '''FastAPI, pytest, Pydantic, SQLite'''],
        ['N4', '''Service de notification async multi-canal''', '''Implementer un service asynchrone de notifications (email, SMS, push) avec queue et retry.''', '''asyncio, aiohttp, Redis, Celery'''],
        ['N5', '''Application clean architecture production-ready''', '''Refactorer une application existante vers une clean architecture avec tests, CI/CD et documentation.''', '''Python, FastAPI, clean arch, Docker'''],
    ],
    'final_project': '''<b>Application Python Production-Ready</b> - Developper une application Python complete en production avec API REST, tests complets (unitaires, integration, e2e), CI/CD configure, documentation auto-generee et monitoring. L'application doit demontrer la maitrise de l'architecture logicielle, de la programmation async, du packaging et des bonnes pratiques de developpement Python professionnel.''',
    'final_project_details': [
        ['API', '''API REST avec FastAPI, validation Pydantic, authentification et documentation OpenAPI'''],
        ['Tests', '''Suite de tests complete : unitaires, integration, e2e avec coverage > 80%'''],
        ['CI/CD', '''Pipeline GitHub Actions avec lint, test, build, deploy et security scanning'''],
        ['Packaging', '''Projet package avec Poetry, Docker multi-stage, configuration par environnement'''],
        ['Monitoring', '''Logging structure, metrics, health checks et error tracking'''],
        ['Documentation', '''Documentation auto-generee, ADR, guide contributeur et API reference'''],
    ],
    'production': [
        ['Deploiement', '''Container Docker deploye sur cloud avec health checks et auto-restart''', '''Docker, Kubernetes, cloud deploy'''],
        ['Monitoring', '''APM integre, log aggregation, error tracking et alerting''', '''Sentry, DataDog, Prometheus'''],
        ['Scaling', '''Horizontal scaling, load balancing, caching et connection pooling''', '''K8s HPA, Redis, gunicorn workers'''],
        ['Securite', '''Dependency scanning, SAST, secrets management, security headers''', '''Snyk, Trivy, Vault, OWASP'''],
        ['Documentation', '''Documentation vivante, changelogs automatiques et runbooks''', '''MkDocs, auto-changelog, wiki'''],
    ],
    'industrial': [
        ['Type checking', '''Verification statique des types avec mypy pour detecter les erreurs a la compilation.''', '''mypy, py.typed, type stubs'''],
        ['Linting et formatage', '''Analyse statique et formatage automatique du code pour la coherence.''', '''ruff, black, isort, pre-commit'''],
        ['Automated testing', '''Suite de tests automatises executee a chaque commit avec coverage.''', '''pytest, coverage, GitHub Actions'''],
        ['Dependency management', '''Gestion deterministe des dependances avec lockfile et audit.''', '''Poetry, pip-audit, dependabot'''],
        ['Code review process', '''Processus de revue de code avec checks automatiques et conventions.''', '''CODEOWNERS, PR templates, CI checks'''],
    ],
    'mission': [
        ['Python avance', '''Maitrise du langage Python pour le developpement d'applications robustes.''', '''N2-N5'''],
        ['API et services', '''Conception et developpement d'APIs et de services backend.''', '''N3-N5'''],
        ['Tests et qualite', '''Implementation de strategies de tests completes et de qualite de code.''', '''N3-N5'''],
        ['Architecture', '''Conception d'architectures logicielles Python scalables et maintenables.''', '''N4-N5'''],
        ['Lead technique', '''Capacite a guider une equipe technique et a definir les standards.''', '''N5'''],
    ],
    'interview': [
        ['Expliquez le GIL de Python et son impact sur la concurrence.''', '''Global Interpreter Lock, impact sur multi-threading, solutions (multiprocessing, async, Cython).''', '''N4-N5'''],
        ['Quels design patterns utilisez-vous le plus en Python et pourquoi ?', '''Decorator, Context Manager, Factory, Strategy avec exemples idiomatiques Python.''', '''N3-N5'''],
        ['Comment optimisez-vous les performances d\'une application Python ?', '''Profiling, algorithms, caching, async, C extensions, memory optimization.''', '''N4-N5'''],
        ['Comment structurez-vous un projet Python professionnel ?', '''Layout, packaging, configuration, CI/CD, documentation, clean architecture.''', '''N3-N5'''],
        ['Quelle est votre approche pour le code review en Python ?', '''Conventions, PEP 8, type checking, tests, documentation, security review.''', '''N3-N5'''],
    ],
    'deliverables': [
        ['Application Python complete', '''Application avec API, tests, CI/CD et documentation.''', '''Code + documentation'''],
        ['Suite de tests', '''Tests unitaires, integration et e2e avec coverage et rapport.''', '''Code + rapport coverage'''],
        ['Architecture logicielle', '''Document d'architecture avec decisions et diagrammes.''', '''PDF + diagrammes'''],
        ['Pipeline CI/CD', '''Pipeline complet avec lint, test, build, deploy et security.''', '''YAML + documentation'''],
        ['Guide de bonnes pratiques', '''Conventions, patterns et guide contributeur.''', '''PDF + templates'''],
    ],
}

# ─────────────────────────────────────────────────────────
# IMPORT REMAINING DOMAINS (7-15)
# ─────────────────────────────────────────────────────────
import sys
sys.path.insert(0, '/home/z/my-project/download')
from parcours_data_part2_fixed import DOMAINS_EXTRA
DOMAINS.update(DOMAINS_EXTRA)

# ═══════════════════════════════════════════════════════════
# MAIN - GENERATE PDF
# ═══════════════════════════════════════════════════════════
OUTPUT_PATH = '/home/z/my-project/download/techpath-pro-parcours-formation.pdf'

def main():
    doc = TocDocTemplate(
        OUTPUT_PATH,
        pagesize=A4,
        leftMargin=LEFT_MARGIN,
        rightMargin=RIGHT_MARGIN,
        topMargin=TOP_MARGIN,
        bottomMargin=BOTTOM_MARGIN,
        title='TechPath Pro - Parcours de Formation',
        author='Z.ai',
        creator='Z.ai',
        subject='Parcours de formation complets de debutant a expert pour 15 domaines techniques'
    )

    story = []

    # Table of Contents
    story.append(Paragraph('<b>Table des matieres</b>', style_toc_title))
    story.append(Spacer(1, 12))
    toc = TableOfContents()
    toc.levelStyles = [style_toc_h1, style_toc_h2]
    story.append(toc)
    story.append(PageBreak())

    # Introduction page
    story.append(Paragraph('<b>TechPath Pro - Parcours de Formation</b>', style_h1))
    story.append(Spacer(1, 12))
    story.append(Paragraph(
        '''Ce document presente la structure complete des parcours de formation TechPath Pro, couvrant 15 domaines techniques strategiques. Chaque parcours est structure en 6 niveaux de progression (Niveau 0 a Niveau 5), de la decouverte jusqu'a l'expertise mission-ready, avec pour chaque niveau des modules detailles, des prerequis, des objectifs, des exercices pratiques, des mini-projets et un projet final complet. Les parcours integrent egalement la preparation aux missions client, la preparation aux entretiens techniques et les livrables finaux attendus.''',
        style_body
    ))
    story.append(Spacer(1, 8))

    # Level description table
    level_cw = [0.12 * AVAILABLE_WIDTH, 0.18 * AVAILABLE_WIDTH, 0.70 * AVAILABLE_WIDTH]
    level_rows = [
        ['Niveau 0', '3 heures', '''Decouverte : premier contact avec le domaine, comprehension des enjeux et du paysage technologique.'''],
        ['Niveau 1', '15-25 heures', '''Debutant : acquisition des fondamentaux techniques et conceptuels du domaine.'''],
        ['Niveau 2', '30-50 heures', '''Junior : mise en pratique autonome sur des cas reels simplifies, premieres realisations.'''],
        ['Niveau 3', '50-70 heures', '''Intermediaire : maitrise des concepts avances, capacite a resoudre des problemes complexes.'''],
        ['Niveau 4', '70-90 heures', '''Avance : expertise technique approfondie, capacite d'architecture et d'optimisation.'''],
        ['Niveau 5', '90-120 heures', '''Expert / Mission-ready : leadership technique, capacite a mener des projets en production.'''],
    ]
    story.append(make_table(
        ['Niveau', 'Duree typique', 'Description'],
        level_rows,
        col_widths=level_cw
    ))
    story.append(Spacer(1, 24))

    # Generate all domain sections
    domain_order = [
        'Data Engineer',
        'Cloud Engineer',
        'DevOps / Platform Engineer',
        'BI / Analytics Engineer',
        'SQL',
        'Python',
        'dbt',
        'Airflow',
        'Spark',
        'Kafka',
        'Snowflake',
        'BigQuery',
        'AWS',
        'Azure',
        'GCP',
    ]

    for domain_name in domain_order:
        if domain_name in DOMAINS:
            add_domain_section(story, domain_name, DOMAINS[domain_name])
            print(f"  Added domain: {domain_name}")

    # Build document
    doc.multiBuild(story)
    print(f"\nPDF generated successfully: {OUTPUT_PATH}")

if __name__ == '__main__':
    main()
