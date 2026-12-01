export type UserRole = 'sysadmin' | 'instructor';

export interface UserDocument {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  isActive: boolean;
  instructorName: string;
  email: string;
  centerName: string;
  regionalName: string;
  specialty?: string;
  createdAt: string;
  updatedAt?: string;
}

export type InstructorCredentials = UserDocument;

export type NodeType = 'markdown' | 'media' | 'code' | 'quiz';

export type ResearchStatus = 'to_research' | 'draft' | 'verified' | 'in_ova';

export type QuizQuestionType = 'single_choice' | 'true_false';

export interface QuizQuestion {
  id: string;
  question: string;
  questionType?: QuizQuestionType;
  options: string[];
  correctIndex: number; // Stored correct answer index (0-based)
  explanation: string;
}

export interface GraphRegion {
  id: string;
  ownerId?: string;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tone: 'indigo' | 'emerald' | 'amber' | 'slate';
  linkedOvaId?: string;
}

export interface GraphNode {
  id: string;
  ownerId?: string;
  title: string;
  type: NodeType;
  researchStatus: ResearchStatus;
  x: number;
  y: number;
  regionId?: string;
  content: string;
  blocks?: LessonBlock[];
  mediaUrl?: string;
  mediaKind?: 'video' | 'article' | 'repository' | 'simulation';
  mediaComment?: string;
  codeLanguage?: string;
  quizQuestions?: QuizQuestion[];
  linkedOvaId?: string;
  linkedLessonId?: string;
  tags: string[];
  updatedAt: string;
}

export interface GraphEdge {
  id: string;
  ownerId?: string;
  sourceId: string;
  targetId: string;
  label: string;
}

export type LessonBlockType =
  | 'heading'
  | 'text'
  | 'link'
  | 'video'
  | 'code'
  | 'callout'
  | 'diagram'
  | 'interactive'
  | 'quote'
  | 'exercise';

export type DiagramKind =
  | 'var_let_const'
  | 'data_types'
  | 'if_else_flow'
  | 'loops_flow'
  | 'try_catch_flow'
  | 'dom_tree'
  | 'dom_events_flow';

export type InteractiveKind =
  | 'array_lab'
  | 'array_functional'
  | 'object_lab'
  | 'dom_lab'
  | 'dom_events_lab';

export type ExerciseDifficulty = 'Básico' | 'Intermedio' | 'Avanzado';

export type ExerciseCategory = 'corto' | 'desarrollo';

export interface LessonBlock {
  id: string;
  type: LessonBlockType;
  title?: string; // Section title, link label, video title, filename, book title, or exercise title
  content: string; // Paragraph HTML/text, code source, book quote, or exercise problem statement
  url?: string; // Target URL for 'link' or 'video'
  relevanceComment?: string; // Hover preview commentary, book pedagogical reflection, or exercise hint
  domainOrSource?: string; // e.g. 'MDN Web Docs', 'YouTube · Canal SENA', 'RFC 9110'
  videoTimestamp?: string; // e.g. '04:10 - 12:30' or '18 min'
  codeLanguage?: string; // e.g. 'typescript', 'sql', 'bash', 'json', 'python', 'cisco'
  calloutTone?: 'info' | 'tip' | 'warning';
  diagramKind?: DiagramKind;
  interactiveKind?: InteractiveKind;
  quoteAuthor?: string; // Author, edition, and publisher for 'quote' blocks
  exerciseDifficulty?: ExerciseDifficulty; // Difficulty badge for 'exercise' blocks
  exerciseCategory?: ExerciseCategory; // 'corto' (5 short proposed exercises) | 'desarrollo' (10 similar exercises to develop)
  exerciseTopic?: string; // Specific sub-topic tested in this separate 'exercise' block
  exerciseStarterCode?: string; // Interactive starter code snippet to edit and execute in-place
  exerciseSolution?: string; // Step-by-step solved code & explanation for 'exercise' blocks
  sourceNodeId?: string; // Optional reference to a GraphNode for bidirectional Canvas <-> OVA sync
  hiddenFromPublic?: boolean; // When true, hidden from the public view (visible only in Instructor Editor)
  collapsedInEditor?: boolean; // When true, collapsed in the Instructor OVA Editor for compact organization
}

export type LessonMacroSectionId =
  | 'blocks'
  | 'linked_nodes'
  | 'quiz';

export interface Lesson {
  id: string;
  order: number;
  title: string;
  durationMinutes: number;
  summary: string;
  contentMarkdown: string;
  blocks?: LessonBlock[];
  mediaUrl?: string;
  mediaTitle?: string;
  mediaComment?: string;
  linkedNodeIds: string[];
  quiz: QuizQuestion[];
  hiddenFromPublic?: boolean; // Hide entire lesson from public view
  sectionOrder?: LessonMacroSectionId[]; // Custom top-to-bottom order of macro sections in the lesson
  hiddenSections?: LessonMacroSectionId[]; // Macro sections hidden from public view
}

export interface OVA {
  id: string;
  ownerId?: string; // Reference to UserDocument.id (Instructor who created the OVA)
  authorName?: string; // Display name of the Instructor author
  code: string;
  title: string;
  programName: string;
  competence: string;
  learningOutcome: string; // RAP (Resultado de Aprendizaje)
  status: 'published' | 'draft';
  description: string;
  estimatedHours: number;
  updatedAt: string;
  lessons: Lesson[];
}

export type KarpathyClusterType = 'index' | 'raw' | 'wiki' | 'labs' | 'practice';

export type BrainLayerIconKind =
  | 'index_hub'
  | 'raw_vault'
  | 'wiki_node'
  | 'lab_model'
  | 'lint_check';

export type BrainMaterialIconKind =
  | 'core'
  | 'book'
  | 'code'
  | 'exercise'
  | 'video'
  | 'diagram'
  | 'interactive'
  | 'concept'
  | 'link';

export type PortSide = 'top' | 'right' | 'bottom' | 'left';

export interface KarpathyBrainNode {
  id: string;
  ownerId?: string;
  ovaId: string;
  lessonId?: string;
  blockId?: string;
  title: string;
  cluster: KarpathyClusterType;
  layerIcon: BrainLayerIconKind; // Icon 1: Clasificación de capa Karpathy
  materialIcon: BrainMaterialIconKind; // Icon 2: Clasificación de tipo de material
  x: number;
  y: number;
  width?: number;
  height?: number;
  expanded?: boolean;
  noteContent?: string;
  zDepth: number; // Factor de profundidad 3D (0.75 a 1.25)
  floatPhase?: number; // Desfase de microanimación 3D
}

export interface KarpathyBrainEdge {
  id: string;
  ownerId?: string;
  ovaId: string;
  sourceId: string;
  targetId: string;
  cluster: KarpathyClusterType;
  label?: string;
  sourcePort?: PortSide;
  targetPort?: PortSide;
}

export interface KarpathyOrbitalZone {
  id: string;
  ownerId?: string;
  ovaId: string;
  cluster: Exclude<KarpathyClusterType, 'index'>;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  radius: number;
}

// ============================================================================
// ESQUEMA DE COLECCIONES DOCUMENTALES NO RELACIONALES (NoSQL Document Model)
// ============================================================================

export interface NoSqlKnowledgeGraphDocument {
  _id: string; // e.g. `graph_${ownerId}`
  ownerId: string;
  updatedAt: string;
  regions: GraphRegion[];
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface NoSqlKarpathyBrainDocument {
  _id: string; // e.g. `brain_${ownerId}_${ovaId}`
  ownerId: string;
  ovaId: string;
  updatedAt: string;
  zones: KarpathyOrbitalZone[];
  nodes: KarpathyBrainNode[];
  edges: KarpathyBrainEdge[];
}

export interface NoSqlDatabaseSnapshot {
  schemaVersion: '2.0.0-nosql';
  exportedAt: string;
  collections: {
    users: UserDocument[];
    ovas: OVA[];
    knowledge_graphs: NoSqlKnowledgeGraphDocument[];
    karpathy_brains: NoSqlKarpathyBrainDocument[];
  };
}
