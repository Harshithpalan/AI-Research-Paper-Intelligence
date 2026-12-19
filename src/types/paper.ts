export interface PaperSection {
  id: string;
  title: string;
  pageStart: number;
  content: string;
}

export interface QuantitativeMetric {
  benchmark: string;
  metric: string;
  value: string;
  context: string;
}

export interface CitationNode {
  id: string;
  label: string;
  type: 'target' | 'reference' | 'concept' | 'citing';
  year?: number;
  citations?: number;
  detail?: string;
}

export interface CitationEdge {
  source: string;
  target: string;
  relation: string;
}

export interface PaperIntelligence {
  tldr: string;
  problemStatement: string;
  keyContributions: string[];
  methodologySummary: string;
  architectureHighlights: string[];
  datasets: string[];
  metrics: QuantitativeMetric[];
  limitations: string[];
  futureWork: string[];
  concepts: string[];
  technicalDepthScore: number; // 1-100
  reproducibilityScore: number; // 1-100
  generatedBy: 'local-nlp' | 'gemini' | 'openai';
}

export interface Paper {
  id: string;
  title: string;
  authors: string[];
  year: number;
  venue: string;
  doi?: string;
  arxivId?: string;
  url?: string;
  pdfUrl?: string;
  citationCount: number;
  abstract: string;
  sections: PaperSection[];
  fullText: string;
  pageCount: number;
  source: 'sample' | 'pdf' | 'openalex';
  concepts: string[];
  references: Array<{
    title: string;
    authors?: string;
    year?: number;
    relation?: string;
  }>;
  intelligence?: PaperIntelligence;
  addedAt: string;
}

export interface GroundedExcerpt {
  sectionTitle: string;
  page: number;
  snippet: string;
  relevance: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  excerpts?: GroundedExcerpt[];
  timestamp: string;
  provider?: 'local-nlp' | 'gemini' | 'openai';
}

export interface LLMConfig {
  provider: 'local-nlp' | 'gemini' | 'openai';
  apiKey: string;
  model: string;
}
