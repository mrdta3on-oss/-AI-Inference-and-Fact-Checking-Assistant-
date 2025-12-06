
export interface LogicAnalysis {
  premises: string[];
  conclusion: string;
  logicalStrength: 'Strong' | 'Moderate' | 'Weak';
  critique: string;
}

export interface BiasAnalysis {
  emotionalWords: string[];
  fallacies: Array<{ name: string; description: string }>;
  tone: string;
  biasScore: number; // 0 to 100
}

export interface FactCheckResult {
  verifiedClaims: Array<{
    claim: string;
    verdict: 'True' | 'False' | 'Mixed' | 'Unverified';
    explanation: string;
  }>;
  summary: string;
}

export interface WebSource {
  title: string;
  uri: string;
  snippet?: string; // Specific paragraph or context from the source
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface AnalysisState {
  logic: LogicAnalysis | null;
  bias: BiasAnalysis | null;
  factCheckText: string | null;
  sources: WebSource[];
}
