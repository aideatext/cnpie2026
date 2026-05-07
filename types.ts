
export type ProjectCategory = '9.1' | '9.2' | '9.3' | '9.4';

export interface GraphNode {
  id: string;
  label: string;
  type: 'concept' | 'evidence' | 'claim' | 'conclusion';
  centrality: number;
  semas: string[];
}

export interface GraphEdge {
  source: string;
  target: string;
  type: 'logical_sequence' | 'reinforcement' | 'elaboration' | 'contrast';
  strength: number;
  label?: string;
}

export interface CohesionMetrics {
  strategic_reinforcement: number;
  unnecessary_redundancy: number;
  logical_flow: number;
  semantic_density: number;
}

export interface AnalysisResult {
  nodes: GraphNode[];
  edges: GraphEdge[];
  metrics: CohesionMetrics;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface RubricScore {
  category: string;
  score: number;
  justification: string;
  recommendation: string;
}

// Fix: Added missing FondepForm export
export interface FondepForm {
  [key: string]: string;
}

export interface StudentSession {
  id: string;
  timestamp: string;
  studentId: string;
  // Fix: Added missing topic field
  topic: string;
  activeCategory: ProjectCategory;
  form: Record<string, string>;
  writtenText: string;
  oralTranscript: string;
  writtenGraph: AnalysisResult | null;
  // Fix: Added missing graph fields found in usage
  oralGraph: AnalysisResult | null;
  socraticGraph: AnalysisResult | null;
  totalScore: number;
  similarityScore: number;
  alignmentFeedback?: string;
  chatHistory: ChatMessage[];
  rubricScores: RubricScore[];
}
