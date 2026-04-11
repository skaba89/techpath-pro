import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const pathsData = [
  { slug: 'data-engineer', title: 'Data Engineer', domain: 'Data Engineer', category: 'Data', description: "Maîtrisez l'art de concevoir, construire et maintenir des pipelines de données robustes et scalables.", icon: '🗄️', levelCount: 6, durationWeeks: 36, difficulty: 'Intermédiaire', modulesCount: 18, color: '#3B82F6', order: 1 },
  { slug: 'cloud-engineer', title: 'Cloud Engineer', domain: 'Cloud Engineer', category: 'Cloud', description: 'Devenez expert en architecture et infrastructure cloud multi-provider.', icon: '☁️', levelCount: 6, durationWeeks: 36, difficulty: 'Intermédiaire', modulesCount: 18, color: '#8B5CF6', order: 2 },
  { slug: 'devops-platform-engineer', title: 'DevOps / Platform Engineer', domain: 'DevOps/Platform Engineer', category: 'DevOps', description: 'Maîtrisez les pratiques DevOps, le CI/CD et la construction de plateformes internes.', icon: '🔄', levelCount: 6, durationWeeks: 36, difficulty: 'Intermédiaire', modulesCount: 18, color: '#10B981', order: 3 },
  { slug: 'bi-analytics-engineer', title: 'BI / Analytics Engineer', domain: 'BI/Analytics Engineer', category: 'BI', description: 'Concevez des architectures BI modernes et maîtrisez les outils analytics.', icon: '📊', levelCount: 6, durationWeeks: 32, difficulty: 'Débutant', modulesCount: 18, color: '#F59E0B', order: 4 },
  { slug: 'sql', title: 'SQL', domain: 'SQL', category: 'Langages', description: "De la requête basique à l'optimisation avancée, maîtrisez SQL de bout en bout.", icon: '🗃️', levelCount: 6, durationWeeks: 20, difficulty: 'Débutant', modulesCount: 12, color: '#EF4444', order: 5 },
  { slug: 'python', title: 'Python', domain: 'Python', category: 'Langages', description: 'Maîtrisez Python pour la data, le web et l\'automatisation.', icon: '🐍', levelCount: 6, durationWeeks: 32, difficulty: 'Débutant', modulesCount: 18, color: '#3B82F6', order: 6 },
  { slug: 'dbt', title: 'dbt', domain: 'dbt', category: 'Data', description: 'Transformez vos données avec dbt : modèles, tests, documentation et CI/CD.', icon: '🔧', levelCount: 6, durationWeeks: 20, difficulty: 'Intermédiaire', modulesCount: 12, color: '#FF6B35', order: 7 },
  { slug: 'airflow', title: 'Airflow', domain: 'Airflow', category: 'Data', description: 'Orchestrez vos pipelines de données avec Apache Airflow en production.', icon: '🌬️', levelCount: 6, durationWeeks: 20, difficulty: 'Intermédiaire', modulesCount: 12, color: '#017CEE', order: 8 },
  { slug: 'spark', title: 'Spark', domain: 'Spark', category: 'Data', description: 'Maîtrisez le traitement distribué avec Apache Spark et le Big Data.', icon: '⚡', levelCount: 6, durationWeeks: 24, difficulty: 'Avancé', modulesCount: 12, color: '#E25A1C', order: 9 },
  { slug: 'kafka', title: 'Kafka', domain: 'Kafka', category: 'Data', description: 'Concevez des architectures event-driven avec Apache Kafka.', icon: '📡', levelCount: 6, durationWeeks: 24, difficulty: 'Avancé', modulesCount: 12, color: '#231F20', order: 10 },
  { slug: 'snowflake', title: 'Snowflake', domain: 'Snowflake', category: 'Cloud', description: 'Architecturez des solutions data sur Snowflake de la base à la production.', icon: '❄️', levelCount: 6, durationWeeks: 20, difficulty: 'Intermédiaire', modulesCount: 12, color: '#29B5E8', order: 11 },
  { slug: 'bigquery', title: 'BigQuery', domain: 'BigQuery', category: 'Cloud', description: 'Maîtrisez le data warehousing serverless avec Google BigQuery.', icon: '🔍', levelCount: 6, durationWeeks: 20, difficulty: 'Intermédiaire', modulesCount: 12, color: '#4285F4', order: 12 },
  { slug: 'aws', title: 'AWS', domain: 'AWS', category: 'Cloud', description: "Devenez architecte AWS certifié et maîtrisez l'écosystème Amazon.", icon: '🔶', levelCount: 6, durationWeeks: 36, difficulty: 'Intermédiaire', modulesCount: 18, color: '#FF9900', order: 13 },
  { slug: 'azure', title: 'Azure', domain: 'Azure', category: 'Cloud', description: 'Construisez des solutions cloud robustes sur Microsoft Azure.', icon: '🔷', levelCount: 6, durationWeeks: 36, difficulty: 'Intermédiaire', modulesCount: 18, color: '#0078D4', order: 14 },
  { slug: 'gcp', title: 'GCP', domain: 'GCP', category: 'Cloud', description: 'Maîtrisez Google Cloud Platform et ses services data/IA.', icon: '🌐', levelCount: 6, durationWeeks: 36, difficulty: 'Intermédiaire', modulesCount: 18, color: '#34A853', order: 15 },
];

const moduleTitlesBySlug: Record<string, string[][]> = {
  'data-engineer': [
    ['Introduction au Data Engineering', 'Rôle et responsabilités', 'Écosystème data'],
    ['SQL fondamental', 'Python pour la data', 'ETL basique'],
    ['Data modeling', 'dbt fundamentals', 'Orchestration Airflow'],
    ['Spark & Big Data', 'Kafka streaming', 'Data quality'],
    ['Architecture data cloud', 'Production & CI/CD', 'Gouvernance data'],
    ['Architecture enterprise', 'Leadership technique', 'Stratégie data'],
  ],
  'cloud-engineer': [
    ['Introduction au Cloud Computing', 'IaaS, PaaS, SaaS', 'Premiers pas avec le Cloud'],
    ['Réseaux et VPC', 'Stockage cloud', 'Compute et containers'],
    ['Architecture microservices', 'Kubernetes fondamentaux', 'Service mesh'],
    ['Multi-cloud strategy', 'Serverless avancé', 'Infrastructure as Code'],
    ['Monitoring et observabilité', 'Sécurité cloud', 'Optimisation des coûts'],
    ['Architecture enterprise', 'Cloud governance', 'Transformation digitale'],
  ],
  'devops-platform-engineer': [
    ['Introduction au DevOps', 'Culture et pratiques', 'Outils de base'],
    ['Git avancé', 'CI/CD avec GitHub Actions', 'Containers Docker'],
    ['Kubernetes en production', 'Helm et déploiement', 'Infrastructure as Code'],
    ['Plateforme interne', 'Developer Experience', 'Self-service tools'],
    ['Observabilité avancée', 'SRE practices', 'Chaos engineering'],
    ['Platform leadership', 'Strategy & governance', 'Mesure d\'impact'],
  ],
  'bi-analytics-engineer': [
    ['Introduction à la BI', 'Outils et écosystème', 'Premiers tableaux de bord'],
    ['Modélisation dimensionnelle', 'SQL analytique', 'ETL pour la BI'],
    ['dbt pour l\'analytics', 'Data visualization', 'Storytelling data'],
    ['Analytics engineering', 'Tests et qualité data', 'Documentation automatique'],
    ['BI self-service', 'Embedded analytics', 'Performance tuning'],
    ['BI governance', 'Strategy & roadmap', 'Leadership data'],
  ],
  'sql': [
    ['Introduction à SQL', 'SELECT et filtres', 'Agrégations de base'],
    ['Jointures', 'Sous-requêtes', 'Fonctions de fenêtre'],
    ['CTE et récursivité', 'Optimisation de requêtes', 'Index et performance'],
    ['Procédures stockées', 'Triggers et vues', 'Transactions avancées'],
    ['Tuning avancé', 'Partitionnement', 'Sécurité et droits'],
    ['Architecture SQL', 'Migration et refactoring', 'SQL en production'],
  ],
  'python': [
    ['Syntaxe Python', 'Types et structures', 'Fonctions de base'],
    ['POO en Python', 'Modules et packages', 'Gestion d\'erreurs'],
    ['Pandas et NumPy', 'Visualisation matplotlib', 'API et requêtes HTTP'],
    ['Decorators et closures', 'Async programming', 'Testing Python'],
    ['Architecture logicielle', 'CI/CD Python', 'Sécurité Python'],
    ['Python en production', 'Microservices Python', 'Leadership technique'],
  ],
  'dbt': [
    ['Introduction à dbt', 'Installation et configuration', 'Premier modèle'],
    ['Modèles dbt', 'Ref et sources', 'Tests et assertions'],
    ['Macros et packages', 'Documentation dbt', 'Snapshots'],
    ['dbt Cloud', 'CI/CD avec dbt', 'Materializations avancées'],
    ['Governance dbt', 'Performance tuning', 'Multi-project dbt'],
    ['dbt en production', 'Analytics engineering', 'Strategy & best practices'],
  ],
  'airflow': [
    ['Introduction à Airflow', 'Architecture Airflow', 'Premier DAG'],
    ['Opérateurs courants', 'XCom et dépendances', 'Templates Jinja'],
    ['DAGs avancés', 'TaskFlow API', 'Hooks et connexions'],
    ['Airflow en production', 'Scaling et performance', 'Monitoring'],
    ['Sécurité Airflow', 'Multi-tenant', 'Custom plugins'],
    ['Architecture enterprise', 'Orchestration multi-workflow', 'Strategy & governance'],
  ],
  'spark': [
    ['Introduction à Spark', 'Architecture Spark', 'RDD fondamentaux'],
    ['Spark SQL', 'DataFrames', 'Optimisations Catalyst'],
    ['Spark Streaming', 'Structured Streaming', 'Window operations'],
    ['MLlib fondamentaux', 'Feature engineering', 'Model deployment'],
    ['Spark sur Kubernetes', 'Performance tuning', 'Memory management'],
    ['Architecture Big Data', 'Lambda architecture', 'Strategy & governance'],
  ],
  'kafka': [
    ['Introduction à Kafka', 'Architecture Kafka', 'Premier producer/consumer'],
    ['Topics et partitions', 'Consumer groups', 'Offsets et delivery'],
    ['Kafka Connect', 'Schema Registry', 'Avro serialization'],
    ['Kafka Streams', 'KTable et KStream', 'Stateful processing'],
    ['Kafka en production', 'Monitoring et alerting', 'Sécurité Kafka'],
    ['Event-driven architecture', 'CQRS et Event Sourcing', 'Strategy & governance'],
  ],
  'snowflake': [
    ['Introduction à Snowflake', 'Architecture Snowflake', 'Première base de données'],
    ['Tables et vues', 'Requêtes avancées', 'Optimisation Snowflake'],
    ['Data loading', 'Snowpipe', 'Streams et Tasks'],
    ['Security et RBAC', 'Cloning et Time Travel', 'Data sharing'],
    ['Performance tuning', 'Warehouse optimization', 'Cost management'],
    ['Architecture enterprise', 'Data mesh Snowflake', 'Strategy & governance'],
  ],
  'bigquery': [
    ['Introduction à BigQuery', 'Architecture BigQuery', 'Premières requêtes'],
    ['SQL BigQuery', 'Fonctions analytiques', 'Optimisation coûts'],
    ['Chargement de données', 'Streaming inserts', 'Scheduled queries'],
    ['BigQuery ML', 'GIS analytics', 'Partitions et clustering'],
    ['Security et IAM', 'Organisation et projets', 'Monitoring'],
    ['Architecture enterprise', 'Analytics platform', 'Strategy & governance'],
  ],
  'aws': [
    ['Introduction à AWS', 'Console et CLI', 'Régions et AZs'],
    ['EC2 et networking', 'S3 et stockage', 'IAM et sécurité'],
    ['RDS et DynamoDB', 'Lambda serverless', 'API Gateway'],
    ['Architecture well-architected', 'Container services', 'CI/CD AWS'],
    ['Monitoring CloudWatch', 'Cost optimization', 'Security best practices'],
    ['Solutions Architect', 'Migration strategy', 'Enterprise governance'],
  ],
  'azure': [
    ['Introduction à Azure', 'Portail et CLI', 'Régions et ressources'],
    ['VMs et networking', 'Azure Storage', 'Azure AD'],
    ['Azure SQL', 'Azure Functions', 'App Service'],
    ['AKS et containers', 'DevOps Azure', 'Architecture patterns'],
    ['Monitoring Azure', 'Cost management', 'Security Center'],
    ['Solutions Architect', 'Migration Azure', 'Enterprise governance'],
  ],
  'gcp': [
    ['Introduction à GCP', 'Console et gcloud', 'Régions et zones'],
    ['Compute Engine', 'Cloud Storage', 'IAM GCP'],
    ['BigQuery fondamental', 'Cloud Functions', 'Cloud Run'],
    ['GKE et containers', 'Dataflow', 'Pub/Sub'],
    ['Operations Suite', 'Cost optimization', 'Security Command Center'],
    ['Cloud Architect', 'Migration GCP', 'Enterprise governance'],
  ],
};

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.quizAttempt.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.userProgress.deleteMany();
  await prisma.document.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.module.deleteMany();
  await prisma.path.deleteMany();
  await prisma.user.deleteMany();

  // Create admin user
  const adminHash = await bcrypt.hash('admin123', 10);
  await prisma.user.create({
    data: {
      email: 'admin@techpath.pro',
      name: 'Admin TechPath',
      passwordHash: adminHash,
      role: 'admin',
      plan: 'enterprise',
      xp: 9500,
      level: 5,
      streak: 30,
    },
  });
  console.log('Created admin user');

  // Create demo user
  const passwordHash = await bcrypt.hash('demo123', 10);
  const demoUser = await prisma.user.create({
    data: {
      email: 'demo@techpath.pro',
      name: 'Jean Dupont',
      passwordHash,
      role: 'learner',
      plan: 'pro',
      xp: 2450,
      level: 3,
      streak: 12,
      lastActiveAt: new Date(),
    },
  });
  console.log('Created demo user:', demoUser.email);

  // Create additional users for leaderboard
  const leaderboardUsers = [
    { name: 'Marie Laurent', email: 'marie@example.com', xp: 8200, level: 5, streak: 28, plan: 'pro' },
    { name: 'Thomas Renard', email: 'thomas@example.com', xp: 6800, level: 4, streak: 21, plan: 'pro' },
    { name: 'Sophie Martin', email: 'sophie@example.com', xp: 5100, level: 4, streak: 18, plan: 'pro' },
    { name: 'Lucas Petit', email: 'lucas@example.com', xp: 3900, level: 3, streak: 15, plan: 'starter' },
    { name: 'Emma Dubois', email: 'emma@example.com', xp: 3200, level: 3, streak: 10, plan: 'pro' },
    { name: 'Hugo Moreau', email: 'hugo@example.com', xp: 2800, level: 3, streak: 8, plan: 'starter' },
    { name: 'Léa Bernard', email: 'lea@example.com', xp: 1500, level: 2, streak: 5, plan: 'starter' },
    { name: 'Nathan Leroy', email: 'nathan@example.com', xp: 800, level: 1, streak: 3, plan: 'starter' },
    { name: 'Chloé Roux', email: 'chloe@example.com', xp: 400, level: 1, streak: 1, plan: 'starter' },
  ];

  for (const u of leaderboardUsers) {
    await prisma.user.create({
      data: {
        email: u.email,
        name: u.name,
        passwordHash: await bcrypt.hash('password123', 10),
        xp: u.xp,
        level: u.level,
        streak: u.streak,
        plan: u.plan,
      },
    });
  }
  console.log('Created leaderboard users');

  // Create paths and modules
  const createdPaths = [];
  for (const pData of pathsData) {
    const path = await prisma.path.create({ data: pData });
    createdPaths.push(path);

    const titles = moduleTitlesBySlug[pData.slug] || [];
    const types = ['lesson', 'exercise', 'project', 'quiz'];
    const durations = [30, 45, 60, 20];

    for (let level = 0; level < 6; level++) {
      const levelTitles = titles[level] || [
        `Introduction et fondamentaux`,
        `Mise en pratique`,
        `Exercices avancés`,
      ];
      for (let i = 0; i < levelTitles.length; i++) {
        await prisma.module.create({
          data: {
            pathId: path.id,
            level,
            title: `N${level} — ${levelTitles[i]}`,
            type: types[i % types.length],
            durationMin: durations[i % durations.length],
            order: level * 3 + i,
          },
        });
      }
    }
  }
  console.log(`Created ${createdPaths.length} paths with modules`);

  // Create progress for demo user on 4 paths
  const dataEngineerPath = createdPaths.find(p => p.slug === 'data-engineer')!;
  const sqlPath = createdPaths.find(p => p.slug === 'sql')!;
  const pythonPath = createdPaths.find(p => p.slug === 'python')!;
  const dbtPath = createdPaths.find(p => p.slug === 'dbt')!;

  const progressPaths = [
    { path: dataEngineerPath, maxLevel: 2 },
    { path: sqlPath, maxLevel: 4 },
    { path: pythonPath, maxLevel: 1 },
    { path: dbtPath, maxLevel: 0 },
  ];

  for (const pp of progressPaths) {
    const modules = await prisma.module.findMany({
      where: { pathId: pp.path.id, level: { lte: pp.maxLevel } },
      orderBy: { order: 'asc' },
    });
    for (let i = 0; i < modules.length; i++) {
      const mod = modules[i];
      const isCompleted = mod.level < pp.maxLevel || (mod.level === pp.maxLevel && i % 2 === 0);
      await prisma.userProgress.create({
        data: {
          userId: demoUser.id,
          moduleId: mod.id,
          pathId: pp.path.id,
          status: isCompleted ? 'completed' : 'in_progress',
          score: isCompleted ? Math.floor(Math.random() * 30 + 70) : null,
          completedAt: isCompleted ? new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000) : null,
        },
      });
    }
  }
  console.log('Created progress for demo user');

  // Create sample documents
  await prisma.document.create({
    data: {
      userId: demoUser.id,
      pathId: sqlPath?.id,
      title: 'Support de cours — SQL Niveau 3 : CTE et Window Functions',
      type: 'course_material',
      status: 'published',
      content: JSON.stringify({
        sections: [
          { title: 'Introduction aux CTE', content: 'Les Common Table Expressions (CTE) permettent de créer des requêtes temporaires nommées within une instruction SELECT. Elles améliorent la lisibilité et la maintenabilité du code SQL. Contrairement aux sous-requêtes, les CTE peuvent être référencées plusieurs fois dans la même requête, ce qui rend le code plus propre et plus performant dans certains cas.', type: 'text' },
          { title: 'Syntaxe des CTE', content: 'WITH nom_cte AS (\n  SELECT ...\n  FROM ...\n)\nSELECT * FROM nom_cte;', type: 'code' },
          { title: 'Exercices CTE', content: '1. Écrivez une CTE qui calcule le chiffre d\'affaires moyen par catégorie\n2. Utilisez une CTE récursive pour générer une série de dates\n3. Combinez plusieurs CTE pour analyser les ventes', type: 'exercise' },
          { title: 'Window Functions', content: 'Les fonctions de fenêtre (window functions) effectuent un calcul sur un ensemble de lignes liées à la ligne courante, sans les grouper comme le ferait GROUP BY. Elles sont essentielles pour les analyses avancées : classements, cumuls, moyennes mobiles, etc.', type: 'text' },
          { title: 'Syntaxe Window Functions', content: 'SELECT\n  nom,\n  département,\n  salaire,\n  ROW_NUMBER() OVER (PARTITION BY département ORDER BY salaire DESC) as rang\nFROM employés;', type: 'code' },
        ],
        metadata: { generatedAt: new Date().toISOString(), aiModel: 'z-ai', wordCount: 1500, estimatedReadTime: '15 min' },
      }),
    },
  });

  await prisma.document.create({
    data: {
      userId: demoUser.id,
      pathId: dataEngineerPath?.id,
      title: "Fiche d'exercices — Data Engineer Niveau 1",
      type: 'exercise_sheet',
      status: 'published',
      content: JSON.stringify({
        sections: [
          { title: 'Exercice 1 : Modélisation ETL', content: 'Concevez un pipeline ETL qui extrait les données de ventes depuis une API REST, les transforme (nettoyage, agrégation) et les charge dans un data warehouse.', type: 'exercise' },
          { title: 'Exercice 2 : Python pour la data', content: 'Écrivez un script Python qui utilise Pandas pour lire un fichier CSV, appliquer des transformations (filtres, jointures, agrégations) et exporter le résultat en Parquet.', type: 'exercise' },
          { title: 'Solution 1', content: '# Pipeline ETL\nimport requests\nimport pandas as pd\n\n# Extract\ndata = requests.get("https://api.sales.com/v1/orders").json()\ndf = pd.DataFrame(data)\n\n# Transform\ndf["date"] = pd.to_datetime(df["date"])\ndf = df[df["amount"] > 0]\nmonthly = df.groupby(df["date"].dt.month)["amount"].sum()\n\n# Load\nmonthly.to_parquet("s3://warehouse/monthly_sales.parquet")', type: 'code' },
          { title: 'Quiz : Fondamentaux ETL', content: 'Q1: Quel est l\'avantage du format Parquet sur le CSV ?\nQ2: Nommez 3 patterns ETL courants\nQ3: Quelle est la différence entre ETL et ELT ?', type: 'quiz' },
        ],
        metadata: { generatedAt: new Date().toISOString(), aiModel: 'z-ai', wordCount: 800, estimatedReadTime: '20 min' },
      }),
    },
  });

  await prisma.document.create({
    data: {
      userId: demoUser.id,
      pathId: pythonPath?.id,
      title: "Guide d'étude — Python Niveau 2",
      type: 'study_guide',
      status: 'draft',
      content: JSON.stringify({
        sections: [
          { title: 'Concepts clés à maîtriser', content: '• Programmation orientée objet (classes, héritage, polymorphisme)\n• Modules et packages (import, création, __init__.py)\n• Gestion des exceptions (try/except/finally, exceptions custom)\n• Itérateurs et générateurs (yield, itertools)', type: 'checklist' },
          { title: 'POO en Python', content: 'class DataPipeline:\n    def __init__(self, name, source):\n        self.name = name\n        self.source = source\n        self._status = "created"\n    \n    @property\n    def status(self):\n        return self._status\n    \n    def run(self):\n        self._status = "running"\n        # traitement\n        self._status = "completed"', type: 'code' },
        ],
        metadata: { generatedAt: new Date().toISOString(), aiModel: 'z-ai', wordCount: 600, estimatedReadTime: '10 min' },
      }),
    },
  });
  console.log('Created sample documents');

  // Create certificates
  await prisma.certificate.create({
    data: {
      userId: demoUser.id,
      pathId: sqlPath?.id,
      title: 'SQL Niveau 2',
      level: 2,
      certNumber: 'CERT-SQL-2026-001',
      issuedAt: new Date('2026-01-15'),
    },
  });
  await prisma.certificate.create({
    data: {
      userId: demoUser.id,
      pathId: dataEngineerPath?.id,
      title: 'Data Engineer Niveau 1',
      level: 1,
      certNumber: 'CERT-DE-2026-002',
      issuedAt: new Date('2026-02-20'),
    },
  });
  console.log('Created sample certificates');

  // Create notifications for demo user
  const notifications = [
    { title: 'Bienvenue sur TechPath Pro !', message: 'Découvrez vos parcours de formation et commencez à apprendre dès maintenant.', type: 'welcome' },
    { title: 'Streak de 10 jours !', message: 'Félicitations ! Vous avez maintenu votre streak pendant 10 jours consécutifs. Continuez comme ça !', type: 'achievement' },
    { title: 'Nouveau module disponible', message: 'Le module "Kafka Streaming" est maintenant disponible dans le parcours Data Engineer.', type: 'content' },
    { title: 'Certificat obtenu', message: 'Vous avez obtenu le certificat "SQL Niveau 2". Consultez votre profil pour le voir.', type: 'certificate' },
    { title: 'Recommandation IA', message: 'Basé sur votre progression, nous vous recommandons de débuter le parcours Airflow.', type: 'recommendation' },
  ];

  for (let i = 0; i < notifications.length; i++) {
    await prisma.notification.create({
      data: {
        userId: demoUser.id,
        title: notifications[i].title,
        message: notifications[i].message,
        type: notifications[i].type,
        read: i > 2, // first 3 are unread
        createdAt: new Date(Date.now() - (notifications.length - i) * 24 * 60 * 60 * 1000),
      },
    });
  }
  console.log('Created notifications');

  // Create badges for demo user
  const badges = [
    { title: 'Premier pas', icon: '🌱', description: 'Avez complété votre premier module' },
    { title: 'Streak Master', icon: '🔥', description: 'Avez maintenu un streak de 7 jours' },
    { title: 'Quiz Ace', icon: '🎯', description: 'Avez obtenu 100% à un quiz' },
    { title: 'Data Explorer', icon: '🗄️', description: 'Avez commencé le parcours Data Engineer' },
    { title: 'SQL Pro', icon: '🗃️', description: 'Avez atteint le niveau 4 en SQL' },
  ];

  for (const badge of badges) {
    await prisma.badge.create({
      data: {
        userId: demoUser.id,
        title: badge.title,
        icon: badge.icon,
        description: badge.description,
        earnedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      },
    });
  }
  console.log('Created badges');

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
