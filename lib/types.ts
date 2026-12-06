export type Severity = 'error' | 'warning' | 'style'

export type IssueCategory =
  | 'grammar'
  | 'spelling'
  | 'punctuation'
  | 'capitalization'
  | 'article'
  | 'preposition'
  | 'tense'
  | 'agreement'
  | 'word_choice'
  | 'word_order'
  | 'sentence_structure'
  | 'clarity'
  | 'style'
  | 'readability'
  | 'coherence'

export interface Issue {
  id: string
  type: 'grammar' | 'spelling' | 'style' | 'punctuation'
  category: IssueCategory
  severity: Severity
  original: string
  correction: string
  explanation: string
  confidence: number // 0.0 - 1.0
  start: number
  end: number
  alternatives?: string[]
}

export interface AnalysisStats {
  grammar: number
  spelling: number
  punctuation: number
  clarity: number
  readability: number
  tone: number
}

export interface AnalysisResult {
  overallScore: number
  summary: string
  issues: Issue[]
  stats: AnalysisStats
}

export type EnglishVariant = 'american' | 'british' | 'canadian' | 'australian'
