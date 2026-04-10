#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import hashlib
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.lib import colors
from reportlab.platypus import Paragraph, Spacer, Table, TableStyle, PageBreak, CondPageBreak
from reportlab.platypus.tableofcontents import TableOfContents
from reportlab.platypus import SimpleDocTemplate
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFontFamily

pdfmetrics.registerFont(TTFont('Times New Roman', '/usr/share/fonts/truetype/english/Times-New-Roman.ttf'))
pdfmetrics.registerFont(TTFont('SimHei', '/usr/share/fonts/truetype/chinese/SimHei.ttf'))
pdfmetrics.registerFont(TTFont('DejaVuSans', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
registerFontFamily('Times New Roman', normal='Times New Roman', bold='Times New Roman')
registerFontFamily('SimHei', normal='SimHei', bold='SimHei')

PAGE_BG=colors.HexColor('#f1f2f2'); HEADER_FILL=colors.HexColor('#37464e')
BORDER=colors.HexColor('#c3d1d7'); ACCENT=colors.HexColor('#bd4a24')
TEXT_PRIMARY=colors.HexColor('#1e2021'); TEXT_MUTED=colors.HexColor('#71787b')
TABLE_STRIPE=colors.HexColor('#f2f3f4')

PAGE_W,PAGE_H=A4; LEFT_M=72; RIGHT_M=72; TOP_M=60; BOTTOM_M=60
AVAILABLE_W=PAGE_W-LEFT_M-RIGHT_M

sH1=ParagraphStyle('H1',fontName='Times New Roman',fontSize=19,leading=26,textColor=ACCENT,spaceBefore=16,spaceAfter=8)
sH2=ParagraphStyle('H2',fontName='Times New Roman',fontSize=14,leading=20,textColor=HEADER_FILL,spaceBefore=12,spaceAfter=6)
sH3=ParagraphStyle('H3',fontName='Times New Roman',fontSize=12,leading=17,textColor=TEXT_PRIMARY,spaceBefore=8,spaceAfter=5)
sBody=ParagraphStyle('Body',fontName='Times New Roman',fontSize=10.5,leading=17,textColor=TEXT_PRIMARY,spaceBefore=0,spaceAfter=5)
sBullet=ParagraphStyle('Bullet',fontName='Times New Roman',fontSize=10.5,leading=17,textColor=TEXT_PRIMARY,spaceBefore=1,spaceAfter=1,leftIndent=18,bulletIndent=6)
sTH=ParagraphStyle('TH',fontName='Times New Roman',fontSize=9.5,leading=13,textColor=colors.white,alignment=TA_CENTER)
sTC=ParagraphStyle('TC',fontName='Times New Roman',fontSize=9,leading=12,textColor=TEXT_PRIMARY)
sCaption=ParagraphStyle('Cap',fontName='Times New Roman',fontSize=8.5,leading=11,textColor=TEXT_MUTED,alignment=TA_CENTER,spaceBefore=2,spaceAfter=5)
sTOCH1=ParagraphStyle('TOCH1',fontName='Times New Roman',fontSize=12,leading=18,leftIndent=20,textColor=TEXT_PRIMARY)
sTOCH2=ParagraphStyle('TOCH2',fontName='Times New Roman',fontSize=10.5,leading=16,leftIndent=40,textColor=TEXT_MUTED)

class TocDocTemplate(SimpleDocTemplate):
    def afterFlowable(self,flowable):
        if hasattr(flowable,'bookmark_name'):
            level=getattr(flowable,'bookmark_level',0)
            text=getattr(flowable,'bookmark_text','')
            key=getattr(flowable,'bookmark_key','')
            self.notify('TOCEntry',(level,text,self.page,key))

def add_heading(text,style,level=0):
    key='h_%s'%hashlib.md5(text.encode('utf-8')).hexdigest()[:8]
    p=Paragraph('<a name="%s"/><b>%s</b>'%(key,text),style)
    p.bookmark_name=text; p.bookmark_level=level; p.bookmark_text=text; p.bookmark_key=key
    return p

H1_ORPHAN=(PAGE_H-TOP_M-BOTTOM_M)*0.15
def add_major(text):
    return [CondPageBreak(H1_ORPHAN),add_heading(text,sH1,0)]

def make_table(headers,rows,col_ratios=None):
    n=len(headers)
    if not col_ratios: col_ratios=[1.0/n]*n
    col_w=[r*AVAILABLE_W for r in col_ratios]
    data=[[Paragraph('<b>%s</b>'%h,sTH) for h in headers]]
    for row in rows:
        data.append([Paragraph(str(c),sTC) for c in row])
    t=Table(data,colWidths=col_w,hAlign='CENTER')
    cmds=[('BACKGROUND',(0,0),(-1,0),HEADER_FILL),('TEXTCOLOR',(0,0),(-1,0),colors.white),
          ('GRID',(0,0),(-1,-1),0.5,BORDER),('VALIGN',(0,0),(-1,-1),'MIDDLE'),
          ('LEFTPADDING',(0,0),(-1,-1),5),('RIGHTPADDING',(0,0),(-1,-1),5),
          ('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),4)]
    for i in range(1,len(data)):
        bg=colors.white if i%2==1 else TABLE_STRIPE
        cmds.append(('BACKGROUND',(0,i),(-1,i),bg))
    t.setStyle(TableStyle(cmds))
    return t

def p(text): return Paragraph(text,sBody)
def bul(text): return Paragraph('<bullet>&bull;</bullet> '+text,sBullet)
def h2(text): return add_heading(text,sH2,1)
def h3(text): return add_heading(text,sH3,1)
def sp(n=8): return Spacer(1,n)

OUTPUT='/home/z/my-project/download/techpath-pro-parcours-formation.pdf'
doc=TocDocTemplate(OUTPUT,pagesize=A4,leftMargin=LEFT_M,rightMargin=RIGHT_M,topMargin=TOP_M,bottomMargin=BOTTOM_M,
    title='TechPath Pro - Parcours de Formation Complets',author='Z.ai',creator='Z.ai')
story=[]

# ── TABLE OF CONTENTS ──
story.append(Paragraph('<b>Table des matieres</b>',ParagraphStyle('TOCTitle',fontName='Times New Roman',fontSize=20,leading=28,textColor=ACCENT,spaceBefore=20,spaceAfter=18)))
toc=TableOfContents()
toc.levelStyles=[sTOCH1,sTOCH2]
story.append(toc)
story.append(PageBreak())

# ── INTRODUCTION ──
story.append(Paragraph('<b>Introduction</b>',sH1))
story.append(p('''Ce document presente l\'ensemble des parcours de formation de la plateforme TechPath Pro. Chaque parcours est concu pour accompagner l\'apprenant du niveau Decouverte jusqu\'au niveau Expert/Mission, en suivant une progression pedagogique structuree et verifiable.'''))
story.append(p('''Le systeme de niveaux TechPath Pro comprend six paliers : Niveau 0 (Decouverte) pour l\'initiation aux concepts fondamentaux, Niveau 1 (Debutant) pour les premieres manipulations pratiques, Niveau 2 (Junior) pour l\'autonomie sur des taches standard, Niveau 3 (Intermediaire) pour la maitrise des cas d\'usage courants, Niveau 4 (Avance) pour la resolution de problemes complexes, et Niveau 5 (Expert/Mission) pour la capacite a intervenir en mission client avec une expertise operationnelle.'''))
story.append(p('''Chaque parcours est structure en neuf sous-sections : vue d\'ensemble, niveaux et progression, modules detailles, exercices et mini-projets, projet final, mise en production et industrialisation, preparation mission client, preparation entretien, et livrables finaux. Cette structure garantit une couverture complete des competences theoriques et pratiques necessaires a l\'exercice professionnel.'''))
story.append(p('''Les parcours couvrent les domaines suivants : Data Engineer, Cloud Engineer, DevOps/Platform Engineer, BI/Analytics Engineer, SQL, Python, dbt, Airflow, Spark, Kafka, Snowflake, BigQuery, AWS, Azure et GCP. Chaque parcours peut etre suivi independamment ou en combinaison avec d\'autres pour construire un profil pluridisciplinaire.'''))
story.append(sp(12))


# ═══════════════════════════════════════════════════════════════
# PARCOURS 1 : DATA ENGINEER
# ═══════════════════════════════════════════════════════════════
story.extend(add_major('1. Data Engineer'))

story.append(h2('1.1 Vue d\'ensemble'))
story.append(p('''Le parcours Data Engineer forme des professionnels capables de concevoir, construire et maintenir des pipelines de donnees robustes et scalables. Le Data Engineer est le architecte de l\'infrastructure de donnees d\'une organisation, garantissant que les donnees sont collectees, transformees et mises a disposition de maniere fiable et performante.'''))
story.append(p('''La demande pour les Data Engineers a cru de plus de 40% ces trois dernieres annees, portee par la transformation numerique des entreprises et l\'explosion des volumes de donnees. Les competences cles incluent la maitrise des pipelines ETL/ELT, la modelisation de donnees, la qualite de donnees et la gouvernance, ainsi que l\'orchestration de flux de traitement complexes.'''))
story.append(p('''Le stack technique couvert comprend Python, SQL, dbt, Apache Airflow, Apache Spark, Apache Kafka, et les entrepots de donnees modernes comme Snowflake et BigQuery. A l\'issue de ce parcours, l\'apprenant sera capable de construire une plateforme de donnees complete, de l\'ingestion brute jusqu\'aux datamarts analytiques.'''))

story.append(h2('1.2 Niveaux et progression'))
story.append(make_table(
    ['Niveau', 'Nom', 'Objectifs', 'Livrables'],
    [
        ['0', 'Decouverte', '''Comprendre le role du Data Engineer et l\'ecosysteme data moderne''', 'Schema d\'architecture data personnalise'],
        ['1', 'Debutant', '''Maitriser les fondamentaux de l\'ETL, SQL et Python pour la donnee''', 'Pipeline ETL simple fonctionnel'],
        ['2', 'Junior', '''Construire des pipelines robustes avec dbt et Airflow''', 'Projet dbt avec tests et documentation'],
        ['3', 'Intermediaire', '''Orchestrer des flux complexes et gerer la qualite de donnees''', 'Pipeline Airflow de production'],
        ['4', 'Avance', '''Optimiser les performances et implementer le streaming''', 'Architecture streaming avec Kafka'],
        ['5', 'Expert/Mission', '''Concevoir des plateformes data enterprise et intervenir en mission''', 'Plateforme data complete en production'],
    ],
    [0.08, 0.15, 0.45, 0.32]
))
story.append(sp(8))

story.append(h2('1.3 Modules detailles'))
story.append(make_table(
    ['Module', 'Niveau', 'Objectifs', 'Prerequis', 'Duree estimee'],
    [
        ['Introduction au Data Engineering', '0', '''Decouvrir le metier, l\'ecosysteme et les cas d\'usage''', 'Aucun', '4h'],
        ['Fondamentaux SQL', '0', 'Maitriser les requetes SELECT, JOIN, GROUP BY', 'Aucun', '8h'],
        ['Python pour la donnee', '1', 'Manipuler des donnees avec pandas et les fichiers', 'SQL base', '12h'],
        ['Introduction a l\'ETL', '1', '''Comprendre les principes d\'extraction, transformation et chargement''', 'Python base', '6h'],
        ['SQL avance : fenetres et CTE', '1', 'Ecrire des requetes analytiques complexes', 'SQL fond.', '8h'],
        ['dbt Fundamentals', '2', 'Creer des models, tests et docs dbt', 'SQL avance', '10h'],
        ['Airflow : DAGs et orchestration', '2', 'Construire et planifier des DAGs Airflow', 'Python inter.', '12h'],
        ['Data Modeling dimensionnel', '2', 'Concevoir des schemas en etoile et flocon', 'SQL avance', '8h'],
        ['Qualite de donnees', '3', 'Implementer des checks et du data observability', 'dbt, SQL', '8h'],
        ['Airflow avance', '3', 'Sensors, XCom, hooks et operateurs custom', 'Airflow base', '10h'],
        ['Spark fondamentaux', '3', 'Traiter des donnees distribuees avec PySpark', 'Python avance', '12h'],
        ['Streaming avec Kafka', '4', 'Concevoir des pipelines de streaming temps reel', 'Python avance', '14h'],
        ['Optimisation de performances', '4', 'Partitionnement, clustering et tuning de requetes', 'Spark, SQL', '10h'],
        ['Gouvernance et securite des donnees', '4', 'Mettre en place des politiques de gouvernance', 'Niv. 3 valide', '8h'],
        ['Architecture data platform', '5', 'Concevoir une plateforme data enterprise end-to-end', 'Tous modules', '16h'],
        ['CI/CD pour le data', '5', 'Automatiser les tests et deploiements de pipelines', 'Git, Airflow', '8h'],
        ['Monitoring et alerting', '5', 'Surveiller les pipelines avec Prometheus et Grafana', 'Airflow, Docker', '8h'],
        ['Mission client : bonnes pratiques', '5', 'Methodologie d\'intervention et livrables client', 'Tous modules', '6h'],
    ],
    [0.22, 0.08, 0.35, 0.20, 0.15]
))
story.append(sp(8))

story.append(h2('1.4 Exercices et mini-projets'))
story.append(make_table(
    ['Exercice/Projet', 'Niveau', 'Description', 'Livrable attendu'],
    [
        ['Cartographie ecosysteme data', '0', '''Identifier les outils data d\'une entreprise et mapper les flux''', 'Diagramme d\'architecture'],
        ['Pipeline CSV vers base', '1', 'Ingestion et transformation de fichiers CSV avec Python', 'Script Python fonctionnel'],
        ['Data warehouse avec dbt', '2', 'Modeliser un entrepot de donnees complet avec dbt', 'Projet dbt avec 10+ modeles'],
        ['DAG Airflow de production', '3', 'Orchestrer un pipeline multi-sources avec gestion d\'erreur', 'DAG avec retries et alertes'],
        ['Streaming CDC avec Kafka', '4', 'Capturer les changements d\'une base et les streamer', 'Pipeline Kafka Connect'],
        ['Benchmark Spark vs SQL', '4', 'Comparer les performances sur un jeu de donnees volumineux', 'Rapport de benchmark'],
        ['Data quality framework', '3', 'Implementer un framework de validation de donnees', 'Framework avec 20+ regles'],
        ['Architecture data platform', '5', 'Concevoir et documenter une plateforme data complete', 'Document d\'architecture'],
    ],
    [0.22, 0.08, 0.42, 0.28]
))
story.append(sp(8))

story.append(h2('1.5 Projet final'))
story.append(p('''Le projet final consiste a construire une plateforme de donnees complete depuis l\'ingestion brute jusqu\'aux datamarts analytiques prêts a l\'emploi. L\'apprenant devra concevoir une architecture couvrant l\'ingestion multi-sources (APIs, fichiers, CDC), la transformation avec dbt, l\'orchestration avec Airflow, et l\'exposition des donnees pour les analystes.'''))
story.append(p('''L\'architecture cible comprend : une couche d\'ingestion avec Kafka Connect et Airflow, une couche de stockage en data lake (S3/GCS), une couche de transformation avec dbt sur Snowflake/BigQuery, une couche de qualite avec Great Expectations, et une couche d\'exposition via des vues analytiques. Le projet doit inclure du CI/CD, du monitoring, et une documentation complete.'''))
story.append(p('''Les livrables attendus sont : le code source complet (Git), la documentation d\'architecture, les tests unitaires et d\'integration, les DAGs Airflow, les models dbt avec tests et docs, le pipeline CI/CD, et un rapport de performance.'''))

story.append(h2('1.6 Mise en production et industrialisation'))
story.append(p('''La mise en production d\'une plateforme de donnees repose sur des pratiques d\'industrialisation rigoureuses. Le deploiement continu des pipelines doit etre automatise via CI/CD (GitHub Actions, GitLab CI), avec des stages de validation, de test et de deploiement separés.'''))
story.append(bul('''Configuration CI/CD : pipeline de test automatique sur chaque PR, deploiement blue-green pour les transformations dbt, rollback automatique en cas d\'echec'''))
story.append(bul('''Monitoring : dashboards Grafana pour la surveillance des pipelines, alertes Slack/PagerDuty sur les echecs, metriques de freshness et de volume'''))
story.append(bul('''Securite : gestion des credentials avec Vault, chiffrement des donnees au repos et en transit, controle d\'acces base sur les roles (RBAC)'''))
story.append(bul('''Gouvernance : catalogage des donnees avec DataHub/OpenMetadata, lignage automatique, politique de retention et de suppression'''))

story.append(h2('1.7 Preparation mission client'))
story.append(p('''Les cinq competences cles pour intervenir en mission Data Engineer client sont : la capacite a auditer une infrastructure data existante, la conception de solutions techniques adaptees au contexte client, la mise en production de pipelines robustes, la communication avec les parties prenantes non-techniques, et la gestion de projet technique en mode agile.'''))
story.append(p('''Les livrables typiques d\'une mission incluent : le rapport d\'audit de l\'existant, le document d\'architecture cible, le plan de migration, les pipelines implementes, la documentation technique et utilisateur, et le plan de formation des equipes.'''))
story.append(p('''Les quick wins en debut de mission consistent a : identifier et resoudre les pipelines cassés, mettre en place un monitoring minimal, documenter l\'architecture existante, et proposer des optimisations a faible cout et fort impact.'''))

story.append(h2('1.8 Preparation entretien'))
story.append(make_table(
    ['Question', 'Niveau attendu', 'Points cles de la reponse'],
    [
        ['1', '2', '''Expliquez la difference entre ETL et ELT. Quand utilisez-vous l\'un ou l\'autre ?''', 'ELT : transformation dans le warehouse, adapté au cloud. ETL : pre-transformation, adapté aux systèmes legacy.'],
        ['2', '2', 'Comment assurez-vous la qualite de donnees dans un pipeline ?', 'Tests dbt, Great Expectations, checks de schema, monitoring de freshness, alertes sur anomalies.'],
        ['3', '3', 'Decrivez l\'architecture d\'un pipeline streaming avec Kafka', 'Producer, topics, consumer groups, Kafka Connect pour CDC, schema registry, exactly-once semantics.'],
        ['4', '3', 'Quels sont les avantages du data modeling dimensionnel ?', 'Performances de requetes, simplicité pour les analystes, extensibilité, compatibilité BI.'],
        ['5', '3', 'Comment optimisez-vous les performances d\'un data warehouse ?', 'Partitionnement, clustering, materialisation, indexing, query caching, right-sizing warehouses.'],
        ['6', '4', 'Comment gerer le schema drift dans un pipeline ?', 'Schema registry, backward/forward compatibility, migration strategies, automated schema evolution.'],
        ['7', '4', 'Expliquez le concept de data mesh et ses implications', 'Decentralisation, domain ownership, data as product, self-serve platform, federated governance.'],
        ['8', '4', 'Comment concevez-vous une strategie de disaster recovery ?', 'RPO/RTO, replication multi-region, backup automatisé, runbooks, chaos engineering.'],
        ['9', '5', 'Comment evaluer le cout total d\'une plateforme data ?', 'TCO : compute, storage, networking, licences, personnel. FinOps practices, reserved capacity.'],
        ['10', '5', 'Quelle approche pour migrer un DWH legacy vers le cloud ?', 'Audit, mapping, stratégie phasée, validation parallèle, rollback plan, formation équipes.'],
    ],
    [0.06, 0.10, 0.44, 0.40]
))
story.append(sp(8))

story.append(h2('1.9 Livrables finaux'))
story.append(bul('Plateforme de donnees complete en production avec ingestion, transformation et exposition'))
story.append(bul('Projet dbt avec 30+ modeles, tests, documentation et lignage'))
story.append(bul('DAGs Airflow orchestres avec monitoring et alerting'))
story.append(bul('Pipeline streaming Kafka avec CDC et schema registry'))
story.append(bul('Framework de qualite de donnees avec 50+ regles de validation'))
story.append(bul('Pipeline CI/CD avec tests automatises et deploiement continu'))
story.append(bul('Documentation d\'architecture et guide d\'utilisation'))
story.append(bul('Rapport de benchmark et recommandations d\'optimisation'))
story.append(bul('Plan de gouvernance des donnees avec catalogage et lignage'))
story.append(PageBreak())


# ═══════════════════════════════════════════════════════════════
# PARCOURS 2 : CLOUD ENGINEER
# ═══════════════════════════════════════════════════════════════
story.extend(add_major('2. Cloud Engineer'))

story.append(h2('2.1 Vue d\'ensemble'))
story.append(p('''Le parcours Cloud Engineer forme des specialistes capables de concevoir, deployer et gerer des infrastructures cloud modernes. Le Cloud Engineer est responsable de l\'architecture, de la securite et de l\'optimisation des ressources cloud, jouant un role central dans la transformation numerique des entreprises.'''))
story.append(p('''Avec la migration massive vers le cloud, la demande pour les Cloud Engineers explose. Les competences cles incluent la maitrise des modeles IaaS, PaaS et SaaS, la conception d\'architectures multi-niveaux, la gestion du reseau et de la securite cloud, ainsi que l\'optimisation des couts. Le stack technique couvre AWS, Azure, GCP, Terraform, Docker et Kubernetes.'''))
story.append(p('''Ce parcours prepare l\'apprenant a obtenir des certifications cloud reconnues et a intervenir sur des missions d\'architecture, de migration et d\'optimisation cloud. A l\'issue, il sera capable de deployer une architecture multi-tier completement codee en Infrastructure as Code.'''))

story.append(h2('2.2 Niveaux et progression'))
story.append(make_table(
    ['Niveau', 'Nom', 'Objectifs', 'Livrables'],
    [
        ['0', 'Decouverte', '''Comprendre les concepts cloud et l\'offre des principaux fournisseurs''', 'Cartographie des services cloud'],
        ['1', 'Debutant', 'Deployer des ressources cloud de base avec la console et le CLI', 'Infrastructure deployee manuellement'],
        ['2', 'Junior', 'Infrastructure as Code avec Terraform et conteneurisation', 'Modules Terraform et Docker'],
        ['3', 'Intermediaire', '''Architectures multi-tier, reseau et securite avances''', 'Architecture securisee avec IaC'],
        ['4', 'Avance', 'Kubernetes, optimisation et architectures distribuees', 'Cluster K8s en production'],
        ['5', 'Expert/Mission', '''Concevoir des architectures enterprise et gerer des migrations''', 'Architecture cloud enterprise complete'],
    ],
    [0.08, 0.15, 0.45, 0.32]
))
story.append(sp(8))

story.append(h2('2.3 Modules detailles'))
story.append(make_table(
    ['Module', 'Niveau', 'Objectifs', 'Prerequis', 'Duree estimee'],
    [
        ['Introduction au Cloud', '0', '''Comprendre les modeles IaaS, PaaS, SaaS et les avantages du cloud''', 'Aucun', '4h'],
        ['Panorama des fournisseurs', '0', 'Comparer AWS, Azure et GCP : services et cas d\'usage', 'Aucun', '4h'],
        ['Fundamentaux reseau cloud', '0', 'VPC, sous-reseaux, load balancers, DNS', 'Notions reseau', '6h'],
        ['Console et CLI de base', '1', 'Naviguer la console et utiliser le CLI pour deployer des ressources', 'Niv. 0', '8h'],
        ['Stockage cloud', '1', 'Maitriser S3/Blob/GCS et les politiques de cycle de vie', 'CLI', '6h'],
        ['Compute : VM et autoscaling', '1', 'Lancer et gerer des instances avec autoscaling', 'CLI, Reseau', '8h'],
        ['Terraform Fundamentals', '2', 'Ecrire des configurations Terraform et gerer l\'etat', 'CLI', '12h'],
        ['Docker et conteneurisation', '2', 'Creer des images Docker et les deployer en cloud', 'Linux base', '10h'],
        ['Securite cloud : IAM', '2', 'Gerer les identites, roles et politiques d\'acces', 'Terraform base', '8h'],
        ['Bases de donnees managees', '2', 'Deployer et configurer RDS/Cloud SQL/Azure SQL', 'SQL, Terraform', '8h'],
        ['Terraform avance : modules', '3', 'Creer des modules reutilisables et gerer multi-env', 'Terraform base', '10h'],
        ['Reseau avance : VPN et peering', '3', 'Connecter des VPC et securiser les flux reseau', 'Reseau cloud', '10h'],
        ['Kubernetes : concepts et deploiement', '3', 'Deployer des applications sur un cluster K8s manage', 'Docker', '14h'],
        ['Security best practices', '4', 'Hardening, WAF, DDoS protection, audit logging', 'IAM, Reseau', '10h'],
        ['Architecture distribuee', '4', 'Multi-region, HA, DRP et chaos engineering', 'K8s, Terraform', '12h'],
        ['Optimisation des couts', '4', 'FinOps : reservation, spot, right-sizing', 'Terraform avance', '8h'],
        ['Architecture enterprise', '5', 'Concevoir des architectures cloud a grande echelle', 'Tous modules', '16h'],
        ['Migration cloud strategie', '5', 'Planifier et executer une migration legacy vers cloud', 'Architecture', '10h'],
        ['Mission client et gouvernance', '5', 'Cadre de gouvernance et bonnes pratiques mission', 'Tous modules', '6h'],
    ],
    [0.22, 0.08, 0.35, 0.20, 0.15]
))
story.append(sp(8))

story.append(h2('2.4 Exercices et mini-projets'))
story.append(make_table(
    ['Exercice/Projet', 'Niveau', 'Description', 'Livrable attendu'],
    [
        ['Cartographie services cloud', '0', 'Mapper les services AWS/Azure/GCP par categorie', 'Tableau comparatif'],
        ['Deployement VM avec CLI', '1', 'Lancer une VM, configurer SSH et installer un serveur web', 'URL accessible du serveur'],
        ['Static website sur S3/Blob', '1', 'Heberger un site statique avec CDN et HTTPS', 'Site web en ligne'],
        ['VPC complet en Terraform', '2', 'Creer un VPC avec sous-reseaux, NAT et bastion', 'Code Terraform fonctionnel'],
        ['Application Docker multi-tier', '2', 'Deployer une app 3 tiers avec Docker Compose', 'docker-compose.yml valide'],
        ['Cluster K8s avec Ingress', '3', 'Deployer un cluster avec services et Ingress controller', 'Application accessible'],
        ['Architecture HA multi-AZ', '4', 'Concevoir et deployer une architecture haute dispo', 'Plan d\'architecture + IaC'],
        ['Audit FinOps', '4', 'Analyser les couts et proposer des optimisations', 'Rapport FinOps detaille'],
    ],
    [0.22, 0.08, 0.42, 0.28]
))
story.append(sp(8))

story.append(h2('2.5 Projet final'))
story.append(p('''Le projet final consiste a concevoir et deployer une architecture cloud multi-tier completement codee en Infrastructure as Code. L\'architecture doit inclure une couche presentation (load balancer + CDN), une couche application (Kubernetes avec autoscaling), une couche donnees (base managee avec read replica), et une couche monitoring (Prometheus + Grafana).'''))
story.append(p('''L\'architecture doit etre deployable en un seul commande via Terraform, avec des environnements de dev, staging et production. La securite doit inclure : VPC isole, bastion SSH, WAF, chiffrement au repos et en transit, et audit logging. Le projet doit demonstrer une strategie de disaster recovery avec un RPO et un RTO definis.'''))
story.append(p('''Les livrables incluent : le code Terraform complet avec modules, les manifests Kubernetes, la documentation d\'architecture, le plan de DRP, le rapport de couts estimes, et les runbooks operationnels.'''))

story.append(h2('2.6 Mise en production et industrialisation'))
story.append(p('''L\'industrialisation d\'une infrastructure cloud repose sur l\'automatisation complete du cycle de vie des ressources. Le deploiement doit etre entierement code en Terraform, avec des pipelines CI/CD qui valident, planifient et appliquent les changements de maniere controlee.'''))
story.append(bul('''CI/CD Infrastructure : validation Terraform fmt/validate/plan sur chaque PR, apply automatique en dev, manuel en prod avec approval gates'''))
story.append(bul('''Monitoring : CloudWatch/Azure Monitor/GCP Monitoring pour les metriques infrastructure, dashboards Grafana pour la vue agregée, alertes sur seuils critiques'''))
story.append(bul('''Securite : rotation automatique des credentials, scan de vulnerabilites des images Docker, policy as code avec OPA/Sentinel, audit trail complet'''))
story.append(bul('''FinOps : tagging systematique des ressources, budgets et alertes, rapports de couts mensuels, optimisation continue via right-sizing et reservations'''))

story.append(h2('2.7 Preparation mission client'))
story.append(p('''Les cinq competences cles pour une mission Cloud Engineer sont : l\'audit d\'infrastructures existantes et l\'identification des quick wins, la conception d\'architectures cibles adaptees aux contraintes client, la migration d\'applications legacy vers le cloud, l\'optimisation des couts et des performances, et la formation des equipes client aux bonnes pratiques cloud.'''))
story.append(p('''Les livrables typiques incluent : le rapport d\'audit Well-Architected, l\'architecture cible documentee, le plan de migration par phases, les modules Terraform de l\'infrastructure, les runbooks operationnels, et le plan de formation des equipes.'''))
story.append(p('''Quick wins en debut de mission : identifier les ressources sous-utilisees, activer le monitoring manquant, mettre en place le tagging pour le FinOps, securiser les buckets storages publics, et proposer des reservations pour les workloads stables.'''))

story.append(h2('2.8 Preparation entretien'))
story.append(make_table(
    ['#', 'Niveau', 'Question', 'Points cles'],
    [
        ['1', '2', '''Expliquez la difference entre IaaS, PaaS et SaaS avec des exemples concrets''', 'IaaS : VM, PaaS : App Engine, SaaS : Office 365. Niveaux de gestion differents.'],
        ['2', '2', 'Qu\'est-ce que l\'Infrastructure as Code et pourquoi est-elle essentielle ?', 'Reproductibilite, versionning, audit, scalabilite, drift detection.'],
        ['3', '3', 'Comment concevez-vous une architecture haute disponibilite ?', 'Multi-AZ, load balancing, auto-scaling, health checks, failover automatique.'],
        ['4', '3', 'Expliquez le concept de VPC et ses composants', 'Sous-reseaux public/prive, NAT gateway, route tables, NACL, security groups.'],
        ['5', '3', 'Comment securisez-vous une infrastructure cloud ?', 'Moindre privilege, encryption, WAF, bastion, audit logs, rotation des secrets.'],
        ['6', '4', 'Quelles strategies pour optimiser les couts cloud ?', 'Reserved instances, spot, right-sizing, scheduling, storage tiers, FinOps.'],
        ['7', '4', 'Expliquez le disaster recovery dans le cloud', 'RPO/RTO, pilot light, warm standby, multi-region active-active, backup.'],
        ['8', '4', 'Comment gerer le drift dans l\'infrastructure as code ?', 'State locking, plan before apply, import existant, drift detection, remediation.'],
        ['9', '5', 'Comment migrer une application monolithe vers le cloud ?', 'Strangler fig, refactor par domaines, lift-and-shift puis modernisation progressive.'],
        ['10', '5', 'Quelle approche pour le multi-cloud ?', 'Abstraction Terraform, API gateway, portabilite des donnees,eviter le vendor lock-in.'],
    ],
    [0.05, 0.08, 0.45, 0.42]
))
story.append(sp(8))

story.append(h2('2.9 Livrables finaux'))
story.append(bul('Architecture cloud multi-tier deployee en IaC avec Terraform'))
story.append(bul('Modules Terraform reutilisables avec documentation'))
story.append(bul('Cluster Kubernetes en production avec monitoring'))
story.append(bul('Pipeline CI/CD pour l\'infrastructure avec validation automatique'))
story.append(bul('Documentation d\'architecture et diagrammes'))
story.append(bul('Plan de disaster recovery avec RPO et RTO definis'))
story.append(bul('Rapport FinOps avec estimations et optimisations'))
story.append(bul('Runbooks operationnels pour les procedures courantes'))
story.append(bul('Audit de securite avec recommandations de remediation'))
story.append(PageBreak())


# ═══════════════════════════════════════════════════════════════
# PARCOURS 3 : DEVOPS / PLATFORM ENGINEER
# ═══════════════════════════════════════════════════════════════
story.extend(add_major('3. DevOps / Platform Engineer'))

story.append(h2('3.1 Vue d\'ensemble'))
story.append(p('''Le parcours DevOps / Platform Engineer forme des professionnels capables de construire et maintenir des plateformes de deploiement continues, des pipelines CI/CD robustes et des systemes d\'observabilite complets. Le DevOps Engineer est le garant de la fluidite entre le developpement et la production, accelerant la livraison tout en maintenant la fiabilite.'''))
story.append(p('''La culture DevOps est devenue un standard de l\'industrie, avec une demande croissante pour des ingenieurs capables d\'automatiser les processus, de conteneuriser les applications et d\'implementer des pratiques SRE. Les competences cles incluent la maitrise de Docker, Kubernetes, Terraform, les outils CI/CD, Prometheus et Grafana.'''))
story.append(p('''Ce parcours prepare l\'apprenant a construire une plateforme DevOps complete, depuis les pipelines de build et de test jusqu\'au deploiement en production avec observabilite, en passant par la gestion de l\'infrastructure as code et l\'orchestration de conteneurs.'''))

story.append(h2('3.2 Niveaux et progression'))
story.append(make_table(
    ['Niveau', 'Nom', 'Objectifs', 'Livrables'],
    [
        ['0', 'Decouverte', '''Comprendre la culture DevOps et le cycle de vie logiciel''', 'Cartographie du pipeline DevOps'],
        ['1', 'Debutant', 'Maitriser Git, Docker et les pipelines CI de base', 'Pipeline CI fonctionnel'],
        ['2', 'Junior', 'Construire des pipelines CD et orchestrer des conteneurs', 'Pipeline CD complet avec K8s'],
        ['3', 'Intermediaire', 'Implementer l\'observabilite et les pratiques SRE', 'Plateforme de monitoring'],
        ['4', 'Avance', 'Concevoir des plateformes et gerer la complexite', 'Platform Engineering complet'],
        ['5', 'Expert/Mission', '''Piloter des transformations DevOps en mission client''', 'Strategie DevOps entreprise'],
    ],
    [0.08, 0.15, 0.45, 0.32]
))
story.append(sp(8))

story.append(h2('3.3 Modules detailles'))
story.append(make_table(
    ['Module', 'Niveau', 'Objectifs', 'Prerequis', 'Duree estimee'],
    [
        ['Culture et principes DevOps', '0', 'Comprendre les 3 ways, CAMS et le cycle DevOps', 'Aucun', '4h'],
        ['Linux et scripting Bash', '0', 'Maitriser la ligne de commande et les scripts shell', 'Aucun', '8h'],
        ['Git avance : branching et workflows', '1', 'Maitriser Git Flow, Trunk-Based et les PR', 'Git base', '6h'],
        ['Docker : images et conteneurs', '1', 'Creer, optimiser et orchestrer des conteneurs', 'Linux', '10h'],
        ['CI avec GitHub Actions', '1', 'Construire des pipelines de build et test', 'Git', '8h'],
        ['Docker Compose et reseau', '2', 'Orchestrer des applications multi-conteneurs', 'Docker', '8h'],
        ['Kubernetes : pods et services', '2', 'Deployer et gerer des applications sur K8s', 'Docker', '12h'],
        ['CD : deploiement continu', '2', 'Implementer des strategies de deploiement', 'CI, K8s base', '10h'],
        ['Terraform pour DevOps', '2', 'Provisionner l\'infrastructure avec Terraform', 'Linux, Git', '10h'],
        ['Observabilite : logs et metriques', '3', 'Implementer la stack ELK et Prometheus', 'K8s, Docker', '12h'],
        ['Grafana et dashboards', '3', 'Creer des dashboards de surveillance', 'Prometheus', '8h'],
        ['SRE : SLI, SLO et error budgets', '3', 'Definir et suivre les indicateurs de fiabilite', 'Monitoring', '8h'],
        ['ArgoCD et GitOps', '4', 'Implementer le deploiement declaratif GitOps', 'K8s, Git', '10h'],
        ['Service Mesh avec Istio', '4', 'Gerer le trafic, la securite et l\'observabilite', 'K8s avance', '12h'],
        ['Platform Engineering', '4', 'Concevoir des plateformes self-service pour les devs', 'Tous modules', '12h'],
        ['Securite DevSecOps', '4', 'Integrer la securite dans le pipeline CI/CD', 'CI/CD, K8s', '10h'],
        ['Architecture de plateforme', '5', 'Concevoir une plateforme DevOps enterprise', 'Tous modules', '14h'],
        ['Transformation DevOps', '5', 'Piloter une transformation organisationnelle', 'Architecture', '8h'],
        ['Mission client DevOps', '5', 'Methodologie et livrables pour missions client', 'Tous modules', '6h'],
    ],
    [0.22, 0.08, 0.35, 0.20, 0.15]
))
story.append(sp(8))

story.append(h2('3.4 Exercices et mini-projets'))
story.append(make_table(
    ['Exercice/Projet', 'Niveau', 'Description', 'Livrable attendu'],
    [
        ['Pipeline CI pour un projet Python', '1', 'Build, test et lint automatise avec GitHub Actions', 'Fichier CI fonctionnel'],
        ['Application microservices Dockerisee', '2', '3 microservices avec Docker Compose et reseau', 'docker-compose.yml + images'],
        ['Deploiement Blue-Green sur K8s', '2', 'Strategy de deploiement sans downtime', 'Manifests K8s + script'],
        ['Stack de monitoring complete', '3', 'Prometheus + Grafana + Alertmanager sur K8s', 'Dashboards et alertes'],
        ['Pipeline GitOps avec ArgoCD', '4', 'Deploiement automatique depuis Git vers K8s', 'Repo Git + ArgoCD config'],
        ['Audit SRE et SLI/SLO', '3', 'Definir et implementer des SLO pour un service', 'Document SRE + dashboards'],
        ['Plateforme self-service', '4', 'Backstage ou equivalent pour les developpeurs', 'Plateforme fonctionnelle'],
        ['Transformation DevOps complete', '5', 'Plan et execution d\'une transformation DevOps', 'Strategie + implementation'],
    ],
    [0.22, 0.08, 0.42, 0.28]
))
story.append(sp(8))

story.append(h2('3.5 Projet final'))
story.append(p('''Le projet final consiste a construire une plateforme DevOps complete avec des pipelines automatises, de l\'orchestration de conteneurs et un systeme d\'observabilite. L\'apprenant doit implementer un pipeline CI/CD complet (build, test, scan securite, deploiement), une infrastructure Kubernetes managee via Terraform et GitOps, et une stack d\'observabilite avec Prometheus, Grafana et Alertmanager.'''))
story.append(p('''L\'architecture doit supporter plusieurs strategies de deploiement (blue-green, canary, rolling), inclure un service mesh pour la gestion du trafic, et implementer des pratiques SRE avec des SLI/SLO definis. La securite doit etre integree a chaque etape du pipeline avec du scan de vulnerabilites et du policy as code.'''))
story.append(p('''Les livrables incluent : le code source complet, les pipelines CI/CD, les manifests Kubernetes, la configuration Terraform, les dashboards Grafana, les runbooks d\'incident, et la documentation de la plateforme.'''))

story.append(h2('3.6 Mise en production et industrialisation'))
story.append(p('''L\'industrialisation d\'une plateforme DevOps repose sur l\'automatisation complete et la reproductibilite. Chaque composant doit etre code, versionne et deployable de maniere declarative. Les pipelines CI/CD doivent couvrir l\'ensemble du cycle de vie logiciel.'''))
story.append(bul('''CI/CD : pipeline multi-stage avec quality gates, scan SAST/DAST, tests d\'integration automatises, deploiement progressif avec canary releases'''))
story.append(bul('''Observabilite : three pillars (logs, metriques, traces), correlation automatique, alerting intelligent avec PagerDuty/Opsgenie'''))
story.append(bul('''Securite : shift-left security, scan des images Docker, policy as code avec OPA, rotation des secrets avec Vault'''))
story.append(bul('''Resilience : chaos engineering avec Litmus/Gremlin, auto-healing K8s, PBR tests, disaster recovery procedure'''))

story.append(h2('3.7 Preparation mission client'))
story.append(p('''Les cinq competences cles pour une mission DevOps sont : l\'audit de la maturite DevOps d\'une organisation, la conception de pipelines CI/CD adaptes, la mise en place de l\'observabilite, la formation des equipes aux pratiques DevOps, et l\'accompagnement au changement organisationnel.'''))
story.append(p('''Livrables typiques : rapport de maturite DevOps, architecture de plateforme cible, pipelines CI/CD implementes, stack de monitoring deployee, documentation operationnelle, et plan de formation.'''))
story.append(p('''Quick wins : automatiser les deploiements manuels, mettre en place un monitoring minimal, creer les premiers pipelines CI, identifier et resoudre les goulots d\'etranglement, et documenter les procedures existantes.'''))

story.append(h2('3.8 Preparation entretien'))
story.append(make_table(
    ['#', 'Niveau', 'Question', 'Points cles'],
    [
        ['1', '2', 'Quelle est la difference entre CI et CD ?', 'CI : integration continue (build/test). CD : deploiement continu (delivery/deploy).'],
        ['2', '2', 'Expliquez les avantages de la conteneurisation', 'Isolation, portabilite, reproductibilite, densite, scalabilite rapide.'],
        ['3', '3', 'Comment concevez-vous un pipeline CI/CD robuste ?', 'Stages, quality gates, parallelisation, artefacts, rollback, caching.'],
        ['4', '3', 'Qu\'est-ce que GitOps et quels sont ses avantages ?', 'Declaratif, versionne, automatique, auditable, reproductible. ArgoCD/Flux.'],
        ['5', '3', 'Expliquez les strategies de deploiement K8s', 'Rolling, blue-green, canary, A/B. Avantages/inconvenients de chacune.'],
        ['6', '4', 'Comment implementez-vous l\'observabilite ?', 'Three pillars : logs (ELK), metriques (Prometheus), traces (Jaeger). Correlation.'],
        ['7', '4', 'Qu\'est-ce que le SRE et comment differenciez-vous SLI/SLO/SLA ?', 'SLI : indicateur. SLO : objectif. SLA : engagement contractuel. Error budgets.'],
        ['8', '4', 'Comment securisez-vous un pipeline CI/CD ?', 'Scan SAST/DAST, secrets management, image signing, policy as code, RBAC.'],
        ['9', '5', 'Comment piloter une transformation DevOps ?', 'Assessment, quick wins, coaching, communauty of practice, metrics-driven.'],
        ['10', '5', 'Quelle approche pour le Platform Engineering ?', 'Self-service, golden paths, developer experience, abstraction, portal (Backstage).'],
    ],
    [0.05, 0.08, 0.45, 0.42]
))
story.append(sp(8))

story.append(h2('3.9 Livrables finaux'))
story.append(bul('Plateforme DevOps complete avec CI/CD, K8s et observabilite'))
story.append(bul('Pipelines CI/CD multi-strategies (blue-green, canary)'))
story.append(bul('Infrastructure Kubernetes provisionnee via Terraform et GitOps'))
story.append(bul('Stack d\'observabilite Prometheus/Grafana avec dashboards et alertes'))
story.append(bul('Documentation SRE avec SLI/SLO et error budgets'))
story.append(bul('Runbooks d\'incident et procedures de disaster recovery'))
story.append(bul('Pipeline DevSecOps avec scan de vulnerabilites'))
story.append(bul('Plateforme self-service pour les developpeurs'))
story.append(bul('Documentation complete et guide d\'utilisation'))
story.append(PageBreak())


# ═══════════════════════════════════════════════════════════════
# PARCOURS 4 : BI / ANALYTICS ENGINEER
# ═══════════════════════════════════════════════════════════════
story.extend(add_major('4. BI / Analytics Engineer'))

story.append(h2('4.1 Vue d\'ensemble'))
story.append(p('''Le parcours BI / Analytics Engineer forme des professionnels capables de transformer des donnees brutes en insights actionnables. L\'Analytics Engineer est le pont entre le Data Engineering et l\'analyse metier, responsable de la modelisation, de la transformation et de l\'exposition des donnees pour la prise de decision.'''))
story.append(p('''Ce role est en pleine expansion avec l\'emergence du Modern Data Stack. Les competences cles incluent la modelisation dimensionnelle (schemas en etoile et flocon), la creation de couches semantiques, la conception de dashboards et la definition de KPIs strategiques. Le stack technique couvre dbt, SQL avance, Power BI, Tableau, Looker et Apache Superset.'''))
story.append(p('''A l\'issue de ce parcours, l\'apprenant sera capable de construire une plateforme analytique complete, depuis les donnees brutes jusqu\'aux dashboards executifs, en passant par les models de transformation dbt et la couche semantique.'''))

story.append(h2('4.2 Niveaux et progression'))
story.append(make_table(
    ['Niveau', 'Nom', 'Objectifs', 'Livrables'],
    [
        ['0', 'Decouverte', '''Comprendre le role de l\'Analytics Engineer et le Modern Data Stack''', 'Cartographie du data stack'],
        ['1', 'Debutant', 'Maitriser SQL analytique et les fondamentaux de la BI', 'Requetes analytiques et rapports'],
        ['2', 'Junior', 'Modeliser avec dbt et creer des dashboards', 'Projet dbt + dashboards BI'],
        ['3', 'Intermediaire', '''Concevoir des couches semantiques et des KPIs''', 'Couche semantique complete'],
        ['4', 'Avance', 'Optimiser et governir les analytics a l\'echelle', 'Gouvernance analytics complete'],
        ['5', 'Expert/Mission', '''Construire des plateformes analytiques enterprise''', 'Plateforme BI enterprise'],
    ],
    [0.08, 0.15, 0.45, 0.32]
))
story.append(sp(8))

story.append(h2('4.3 Modules detailles'))
story.append(make_table(
    ['Module', 'Niveau', 'Objectifs', 'Prerequis', 'Duree estimee'],
    [
        ['Introduction au Modern Data Stack', '0', '''Decouvrir l\'ecosysteme et les outils du Modern Data Stack''', 'Aucun', '4h'],
        ['Role de l\'Analytics Engineer', '0', 'Comprendre les responsabilites et le positionnement', 'Aucun', '3h'],
        ['SQL analytique : aggreagations', '1', 'Maitriser GROUP BY, HAVING, fonctions de fenetrage', 'SQL base', '8h'],
        ['SQL avance : CTE et recursive', '1', 'Ecrire des requetes complexes et modulaires', 'SQL inter.', '8h'],
        ['Introduction aux outils BI', '1', 'Decouvrir Power BI, Tableau, Looker et Superset', 'SQL', '6h'],
        ['Data Modeling dimensionnel', '2', 'Concevoir des schemas en etoile et flocon', 'SQL avance', '10h'],
        ['dbt Fundamentals', '2', 'Creer des models, ref, source et docs', 'SQL avance', '12h'],
        ['Dashboards avec Power BI', '2', 'Creer des rapports interactifs et visuels', 'SQL, BI base', '10h'],
        ['Dashboards avec Tableau', '2', 'Concevoir des visualisations avancees', 'SQL, BI base', '10h'],
        ['Couche semantique', '3', 'Definir des metriques et dimensions reutilisables', 'dbt, SQL', '10h'],
        ['KPIs et scorecards', '3', 'Concevoir des indicateurs de performance strategiques', 'Data model.', '8h'],
        ['dbt avance : macros et packages', '3', 'Automatiser et reutiliser avec macros et packages', 'dbt base', '10h'],
        ['Looker et LookML', '3', 'Modeliser avec LookML et creer des explores', 'SQL, dbt', '10h'],
        ['Tests et documentation dbt', '4', 'Implementer des tests avances et generer la docs', 'dbt avance', '8h'],
        ['Gouvernance des analytics', '4', 'Mettre en place des standards et processes', 'dbt, BI', '8h'],
        ['Optimisation des requetes', '4', 'Tuning SQL et materialisation dbt', 'SQL avance', '8h'],
        ['Architecture analytics platform', '5', 'Concevoir une plateforme analytique enterprise', 'Tous modules', '14h'],
        ['Self-service analytics', '5', 'Permettre l\'analyse autonome des utilisateurs metier', 'Architecture', '8h'],
        ['Mission client BI', '5', 'Methodologie et livrables pour missions analytics', 'Tous modules', '6h'],
    ],
    [0.22, 0.08, 0.35, 0.20, 0.15]
))
story.append(sp(8))

story.append(h2('4.4 Exercices et mini-projets'))
story.append(make_table(
    ['Exercice/Projet', 'Niveau', 'Description', 'Livrable attendu'],
    [
        ['Cartographie Modern Data Stack', '0', 'Identifier les composants d\'un stack analytics moderne', 'Diagramme architecture'],
        ['Requetes analytiques avancees', '1', 'Ecrire 10 requetes avec CTE et fonctions de fenetre', 'Notebook SQL'],
        ['Projet dbt de transformation', '2', 'Creer 15+ models dbt avec tests et documentation', 'Projet dbt complet'],
        ['Dashboard executif Power BI', '2', 'Concevoir un dashboard interactif pour la direction', 'Rapport .pbix'],
        ['Couche semantique Looker', '3', 'Creer un modele LookML avec explores et metriques', 'Looker project'],
        ['Framework de KPIs', '3', 'Definir 20 KPIs avec seuils et alertes', 'Document KPIs + dashboards'],
        ['Suite de tests dbt avancee', '4', 'Implementer 30+ tests custom et dbt-utils', 'Suite de tests complete'],
        ['Plateforme self-service', '5', 'Concevoir et deployer une plateforme self-service BI', 'Plateforme fonctionnelle'],
    ],
    [0.22, 0.08, 0.42, 0.28]
))
story.append(sp(8))

story.append(h2('4.5 Projet final'))
story.append(p('''Le projet final consiste a construire une plateforme analytique complete depuis les donnees brutes jusqu\'aux dashboards executifs. L\'apprenant doit implementer un projet dbt avec des layers staging, intermediate et mart, une couche semantique avec des metriques reutilisables, et des dashboards BI pour differents niveaux de l\'organisation (operationnel, management, executif).'''))
story.append(p('''L\'architecture doit inclure : une zone d\'ingestion (raw data de sources multiples), une zone de staging (cleaning et standardisation), une zone intermediaire (business logic), une zone de marts (domain-specific), et une couche d\'exposition (dashboards et rapports). Le projet doit inclure une gouvernance complete avec lignage, documentation et tests.'''))
story.append(p('''Livrables : projet dbt complet (40+ models), couche semantique, 5+ dashboards pour differents publics, documentation de gouvernance, rapport de performance, et guide d\'utilisation pour les analystes.'''))

story.append(h2('4.6 Mise en production et industrialisation'))
story.append(p('''L\'industrialisation d\'une plateforme analytique repose sur la fiabilite des transformations et la qualite des dashboards. Le deploiement des models dbt doit suivre un processus CI/CD rigoureux, avec validation des tests avant mise en production.'''))
story.append(bul('''CI/CD dbt : execution des tests sur chaque PR, dbt run sur environnement de staging, validation visuelle des dashboards, promotion en production avec approval'''))
story.append(bul('''Monitoring : suivi de la freshness des donnees, alertes sur les echecs de pipeline, metriques d\'utilisation des dashboards, qualite des donnes'''))
story.append(bul('''Gouvernance : catalogue de donnees avec definitions business, lignage automatique, politique de nommage, controle d\'acces aux donnees sensibles'''))
story.append(bul('''Performance : optimisation des requetes SQL, materialisation strategique, caching des dashboards, partitionnement des tables'''))

story.append(h2('4.7 Preparation mission client'))
story.append(p('''Les cinq competences cles pour une mission Analytics Engineer sont : l\'audit de l\'existant analytique et des besoins metier, la conception de modeles de donnees dimensionnels, la creation de dashboards actionnables, la mise en place de la gouvernance analytics, et la formation des utilisateurs.'''))
story.append(p('''Livrables typiques : audit des rapports existants, modele de donnees cible, projet dbt, dashboards, documentation utilisateur, et plan de gouvernance.'''))
story.append(p('''Quick wins : identifier les rapports non utilises, creer un dashboard pilote a forte valeur, mettre en place les premiers tests dbt, et documenter les definitions business.'''))

story.append(h2('4.8 Preparation entretien'))
story.append(make_table(
    ['#', 'Niveau', 'Question', 'Points cles'],
    [
        ['1', '2', 'Expliquez la difference entre un schema en etoile et en flocon', 'Etoile : denormalise, performances. Flocon : normalise, flexibilite.'],
        ['2', '2', 'Qu\'est-ce que dbt et comment s\'integre-t-il dans le data stack ?', 'Transformation, versionne, testable, documente. ELT moderne.'],
        ['3', '3', 'Comment concevez-vous une couche semantique ?', 'Metriques reutilisables, dimensions, filtres, coherence. LookML/metricflow.'],
        ['4', '3', 'Comment assurez-vous la qualite des donnees dans les dashboards ?', 'Tests dbt, validation, reconciliation, monitoring freshness.'],
        ['5', '3', 'Quels KPIs recommandez-vous pour un e-commerce ?', 'CAC, LTV, panier moyen, taux de conversion, retention, NPS.'],
        ['6', '4', 'Comment optimisez-vous les performances d\'un data warehouse ?', 'Clustering, partitionnement, materialisation, query caching.'],
        ['7', '4', 'Expliquez le concept de data mesh pour les analytics', 'Domain ownership, data as product, self-serve, federated governance.'],
        ['8', '4', 'Comment gerer les changements de schema dans les dashboards ?', 'Versionnage, backward compatibility, migration progressive, testing.'],
        ['9', '5', 'Comment construiriez-vous une plateforme self-service analytics ?', 'Semantic layer, certified datasets, templates, governance, training.'],
        ['10', '5', 'Quelle strategie pour migrer des rapports legacy ?', 'Audit, priorisation, migration progressive, parallel run, formation.'],
    ],
    [0.05, 0.08, 0.45, 0.42]
))
story.append(sp(8))

story.append(h2('4.9 Livrables finaux'))
story.append(bul('Projet dbt complet avec 40+ models, tests et documentation'))
story.append(bul('Couche semantique avec metriques et dimensions reutilisables'))
story.append(bul('5+ dashboards BI pour differents niveaux organisationnels'))
story.append(bul('Framework de gouvernance analytics avec catalogage'))
story.append(bul('Suite de tests dbt avec 50+ regles de validation'))
story.append(bul('Documentation utilisateur et guide d\'utilisation'))
story.append(bul('Rapport de performance et recommandations d\'optimisation'))
story.append(bul('Pipeline CI/CD pour les transformations dbt'))
story.append(PageBreak())

