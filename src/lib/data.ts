export interface Path {
  id: string;
  slug: string;
  title: string;
  domain: string;
  category: string;
  description: string;
  icon: string;
  levelCount: number;
  durationWeeks: number;
  difficulty: string;
  modulesCount: number;
  color: string;
}

export interface Module {
  id: string;
  pathId: string;
  level: number;
  title: string;
  type: 'lesson' | 'exercise' | 'project' | 'quiz';
  durationMin: number;
  completed: boolean;
}

export interface UserProgress {
  level: number;
  xp: number;
  streak: number;
  modulesCompleted: number;
  totalModules: number;
  activePaths: ActivePath[];
}

export interface ActivePath {
  pathId: string;
  pathTitle: string;
  pathIcon: string;
  progress: number;
  currentLevel: number;
  color: string;
}

export const paths: Path[] = [
  { id: '1', slug: 'data-engineer', title: 'Data Engineer', domain: 'Data Engineer', category: 'Data', description: 'Maîtrisez l\'art de concevoir, construire et maintenir des pipelines de données robustes et scalables.', icon: '🗄️', levelCount: 6, durationWeeks: 36, difficulty: 'Intermédiaire', modulesCount: 18, color: '#3B82F6' },
  { id: '2', slug: 'cloud-engineer', title: 'Cloud Engineer', domain: 'Cloud Engineer', category: 'Cloud', description: 'Devenez expert en architecture et infrastructure cloud multi-provider.', icon: '☁️', levelCount: 6, durationWeeks: 36, difficulty: 'Intermédiaire', modulesCount: 18, color: '#8B5CF6' },
  { id: '3', slug: 'devops-platform-engineer', title: 'DevOps / Platform Engineer', domain: 'DevOps/Platform Engineer', category: 'DevOps', description: 'Maîtrisez les pratiques DevOps, le CI/CD et la construction de plateformes internes.', icon: '🔄', levelCount: 6, durationWeeks: 36, difficulty: 'Intermédiaire', modulesCount: 18, color: '#10B981' },
  { id: '4', slug: 'bi-analytics-engineer', title: 'BI / Analytics Engineer', domain: 'BI/Analytics Engineer', category: 'BI', description: 'Concevez des architectures BI modernes et maîtrisez les outils analytics.', icon: '📊', levelCount: 6, durationWeeks: 32, difficulty: 'Débutant', modulesCount: 18, color: '#F59E0B' },
  { id: '5', slug: 'sql', title: 'SQL', domain: 'SQL', category: 'Langages', description: 'De la requête basique à l\'optimisation avancée, maîtrisez SQL de bout en bout.', icon: '🗃️', levelCount: 6, durationWeeks: 20, difficulty: 'Débutant', modulesCount: 12, color: '#EF4444' },
  { id: '6', slug: 'python', title: 'Python', domain: 'Python', category: 'Langages', description: 'Maîtrisez Python pour la data, le web et l\'automatisation.', icon: '🐍', levelCount: 6, durationWeeks: 32, difficulty: 'Débutant', modulesCount: 18, color: '#3B82F6' },
  { id: '7', slug: 'dbt', title: 'dbt', domain: 'dbt', category: 'Data', description: 'Transformez vos données avec dbt : modèles, tests, documentation et CI/CD.', icon: '🔧', levelCount: 6, durationWeeks: 20, difficulty: 'Intermédiaire', modulesCount: 12, color: '#FF6B35' },
  { id: '8', slug: 'airflow', title: 'Airflow', domain: 'Airflow', category: 'Data', description: 'Orchestrez vos pipelines de données avec Apache Airflow en production.', icon: '🌬️', levelCount: 6, durationWeeks: 20, difficulty: 'Intermédiaire', modulesCount: 12, color: '#017CEE' },
  { id: '9', slug: 'spark', title: 'Spark', domain: 'Spark', category: 'Data', description: 'Maîtrisez le traitement distribué avec Apache Spark et le Big Data.', icon: '⚡', levelCount: 6, durationWeeks: 24, difficulty: 'Avancé', modulesCount: 12, color: '#E25A1C' },
  { id: '10', slug: 'kafka', title: 'Kafka', domain: 'Kafka', category: 'Data', description: 'Concevez des architectures event-driven avec Apache Kafka.', icon: '📡', levelCount: 6, durationWeeks: 24, difficulty: 'Avancé', modulesCount: 12, color: '#231F20' },
  { id: '11', slug: 'snowflake', title: 'Snowflake', domain: 'Snowflake', category: 'Cloud', description: 'Architecturez des solutions data sur Snowflake de la base à la production.', icon: '❄️', levelCount: 6, durationWeeks: 20, difficulty: 'Intermédiaire', modulesCount: 12, color: '#29B5E8' },
  { id: '12', slug: 'bigquery', title: 'BigQuery', domain: 'BigQuery', category: 'Cloud', description: 'Maîtrisez le data warehousing serverless avec Google BigQuery.', icon: '🔍', levelCount: 6, durationWeeks: 20, difficulty: 'Intermédiaire', modulesCount: 12, color: '#4285F4' },
  { id: '13', slug: 'aws', title: 'AWS', domain: 'AWS', category: 'Cloud', description: 'Devenez architecte AWS certifié et maîtrisez l\'écosystème Amazon.', icon: '🔶', levelCount: 6, durationWeeks: 36, difficulty: 'Intermédiaire', modulesCount: 18, color: '#FF9900' },
  { id: '14', slug: 'azure', title: 'Azure', domain: 'Azure', category: 'Cloud', description: 'Construisez des solutions cloud robustes sur Microsoft Azure.', icon: '🔷', levelCount: 6, durationWeeks: 36, difficulty: 'Intermédiaire', modulesCount: 18, color: '#0078D4' },
  { id: '15', slug: 'gcp', title: 'GCP', domain: 'GCP', category: 'Cloud', description: 'Maîtrisez Google Cloud Platform et ses services data/IA.', icon: '🌐', levelCount: 6, durationWeeks: 36, difficulty: 'Intermédiaire', modulesCount: 18, color: '#34A853' },
];

export const levelLabels = [
  'Découverte',
  'Débutant',
  'Junior',
  'Intermédiaire',
  'Avancé',
  'Expert / Mission-ready',
];

export function getModulesForPath(pathId: string, level: number): Module[] {
  const path = paths.find(p => p.id === pathId);
  if (!path) return [];
  
  const modulesPerLevel = Math.ceil(path.modulesCount / path.levelCount);
  const types: Module['type'][] = ['lesson', 'exercise', 'project', 'quiz'];
  
  return Array.from({ length: modulesPerLevel }, (_, i) => ({
    id: `${pathId}-${level}-${i}`,
    pathId,
    level,
    title: `Module ${level * modulesPerLevel + i + 1} — ${getModuleTitle(path.slug, level, i)}`,
    type: types[i % types.length],
    durationMin: [30, 45, 60, 20][i % 4],
    completed: Math.random() > 0.7,
  }));
}

function getModuleTitle(slug: string, level: number, index: number): string {
  const titles: Record<string, string[][]> = {
    'data-engineer': [
      ['Introduction au Data Engineering', 'Rôle et responsabilités', 'Écosystème data'],
      ['SQL fondamental', 'Python pour la data', 'ETL basique'],
      ['Data modeling', 'dbt fundamentals', 'Orchestration Airflow'],
      ['Spark & Big Data', 'Kafka streaming', 'Data quality'],
      ['Architecture data cloud', 'Production & CI/CD', 'Gouvernance data'],
      ['Architecture enterprise', 'Leadership technique', 'Stratégie data'],
    ],
  };
  
  const fallback = [
    ['Introduction et fondamentaux', 'Concepts clés', 'Premiers pas pratiques'],
    ['Approfondissement', 'Mise en pratique', 'Exercices avancés'],
    ['Niveau intermédiaire', 'Projets guidés', 'Bonnes pratiques'],
    ['Concepts avancés', 'Optimisation', 'Architecture'],
    ['Production & industrialisation', 'Monitoring', 'Sécurité'],
    ['Expertise & leadership', 'Mentorat', 'Stratégie'],
  ];
  
  const source = titles[slug] || fallback;
  return source[level]?.[index] || fallback[level]?.[index] || `Module avancé ${index + 1}`;
}

export const mockProgress: UserProgress = {
  level: 3,
  xp: 2450,
  streak: 12,
  modulesCompleted: 34,
  totalModules: 180,
  activePaths: [
    { pathId: '1', pathTitle: 'Data Engineer', pathIcon: '🗄️', progress: 45, currentLevel: 2, color: '#3B82F6' },
    { pathId: '5', pathTitle: 'SQL', pathIcon: '🗃️', progress: 72, currentLevel: 4, color: '#EF4444' },
    { pathId: '6', pathTitle: 'Python', pathIcon: '🐍', progress: 28, currentLevel: 1, color: '#3B82F6' },
    { pathId: '7', pathTitle: 'dbt', pathIcon: '🔧', progress: 15, currentLevel: 0, color: '#FF6B35' },
  ],
};

export const mockRecommendations = [
  { id: 'r1', title: 'Maîtriser les CTE et Window Functions SQL', pathTitle: 'SQL', level: 3, reason: 'Basé sur votre progression SQL — ce module est le prochain logique', type: 'module' as const },
  { id: 'r2', title: 'Débuter le parcours Airflow', pathTitle: 'Airflow', level: 0, reason: 'Complément naturel de votre parcours Data Engineer', type: 'path' as const },
  { id: 'r3', title: 'Projet : Pipeline ETL complet', pathTitle: 'Data Engineer', level: 2, reason: 'Mettez en pratique vos compétences acquises', type: 'project' as const },
  { id: 'r4', title: 'Optimisation des requêtes SQL', pathTitle: 'SQL', level: 4, reason: 'Vous êtes prêt pour les techniques avancées', type: 'module' as const },
];
