import { NextResponse } from 'next/server'
import { AnalysisResult, Issue, EnglishVariant, IssueCategory, Severity } from '@/lib/types'

function findBestOccurrence(chunkText: string, original: string, startHint: number): { start: number; end: number } | null {
  if (!original || typeof original !== 'string') return null

  // 1. Direct check at startHint
  if (startHint >= 0 && startHint + original.length <= chunkText.length) {
    if (chunkText.substring(startHint, startHint + original.length) === original) {
      return { start: startHint, end: startHint + original.length }
    }
  }

  // 2. Find all exact occurrences of 'original' in chunkText
  const matches: number[] = []
  let pos = chunkText.indexOf(original)
  while (pos !== -1) {
    matches.push(pos)
    pos = chunkText.indexOf(original, pos + 1)
  }

  // 3. If exact matches exist, pick the one closest to startHint
  if (matches.length > 0) {
    if (startHint >= 0) {
      matches.sort((a, b) => Math.abs(a - startHint) - Math.abs(b - startHint))
    }
    const bestStart = matches[0]
    return { start: bestStart, end: bestStart + original.length }
  }

  // 4. Fallback: Case-insensitive search
  const lowerChunk = chunkText.toLowerCase()
  const lowerOrig = original.toLowerCase()
  const lowerMatches: number[] = []
  let lPos = lowerChunk.indexOf(lowerOrig)
  while (lPos !== -1) {
    lowerMatches.push(lPos)
    lPos = lowerChunk.indexOf(lowerOrig, lPos + 1)
  }

  if (lowerMatches.length > 0) {
    if (startHint >= 0) {
      lowerMatches.sort((a, b) => Math.abs(a - startHint) - Math.abs(b - startHint))
    }
    const bestStart = lowerMatches[0]
    return { start: bestStart, end: bestStart + original.length }
  }

  // 5. Fallback: Trim original if whitespace surrounding it caused mismatch
  const trimmed = original.trim()
  if (trimmed && trimmed !== original) {
    return findBestOccurrence(chunkText, trimmed, startHint)
  }

  return null
}

async function analyzeChunk(
  chunkText: string,
  chunkOffset: number,
  fullText: string,
  apiKey: string,
  variant: EnglishVariant,
  domain: string,
  context: string
): Promise<{ issues: Issue[]; overallScore: number; summary: string; stats: any }> {
  const systemPrompt = `You are Fluentia, an elite AI writing assistant, senior editor, and master linguist.
Your mission is to analyze English text in full context and identify genuine errors across all linguistic categories:

1. SPELLING & TYPOS: Misspellings ('recieve' -> 'receive', 'definately' -> 'definitely'), incorrect word forms ('runned' -> 'ran', 'writed' -> 'wrote').
2. VERB TENSE & CONSISTENCY: Incorrect tense usage, mixed tenses in the same temporal context ('Yesterday he goes to school' -> 'went').
3. SUBJECT-VERB AGREEMENT: Singular/plural mismatch ('She go' -> 'goes', 'They is' -> 'are', 'The list of items are' -> 'is').
4. ARTICLES & PREPOSITIONS: Missing or incorrect articles ('a apple' -> 'an apple', 'a European' is correct), wrong prepositions ('arrive to home' -> 'arrive home', 'interested for' -> 'interested in').
5. PRONOUNS & POSSESSIVES: Misaligned antecedent ('its' vs 'it's', 'their' vs 'they're' vs 'there', 'your' vs 'you're', 'whose' vs 'who's').
6. AUXILIARY & MODAL VERBS: Errors in modals ('should of' -> 'should have', 'must to go' -> 'must go').
7. INFINITIVES & GERUNDS: Wrong verbal noun or verb form ('enjoy to read' -> 'enjoy reading', 'stopped to work' vs 'stopped working').
8. IRREGULAR VERBS & PLURALS: Faulty irregular past forms or plurals ('childs' -> 'children', 'teeths' -> 'teeth').
9. WORD CHOICE & CONFUSABLES: Commonly confused homophones ('affect' vs 'effect', 'accept' vs 'except', 'than' vs 'then', 'loose' vs 'lose').
10. SENTENCE STRUCTURE & CLAUSES: Fragments, run-ons, comma splices, incorrect conjunctions, misplaced modifiers.
11. CAPITALIZATION & PUNCTUATION: Sentence-start capitalization, proper nouns, missing commas after introductory clauses, missing tag question commas/marks, missing question marks on direct questions.
12. CLARITY & WORDINESS: Unnecessary repetition, bloated phrasing ('in order to' -> 'to'), awkward sentence construction.

CLASSIFICATION INSTRUCTIONS:
- 'type': MUST be one of: "grammar", "spelling", "style", "punctuation".
- 'category': MUST be one of: "grammar", "spelling", "punctuation", "capitalization", "article", "preposition", "tense", "agreement", "word_choice", "word_order", "sentence_structure", "clarity", "style", "readability", "coherence".
- 'severity':
  - "error": Objective grammatical mistakes, misspellings, agreement failures, incorrect punctuation.
  - "warning": Awkward phrasing, questionable tense shifts, dialect inconsistencies, ambiguity.
  - "style": Optional writing enhancements, conciseness suggestions, tone refinements.
- 'original': MUST be an EXACT, literal substring copied from the input text.
- 'correction': The proposed replacement substring.
- 'explanation': Clear, helpful 1-sentence explanation of why the change is recommended.
- 'start': Estimated 0-indexed character offset of 'original' in the provided text.
- 'end': Estimated 0-indexed character offset end (start + length).

CRITICAL MANDATES:
- NEVER flag standard, grammatically correct sentences as erroneous.
- Respect dialect variations for target English variant: ${variant.toUpperCase()}.
- Return ONLY a valid JSON object matching the requested schema.

JSON SCHEMA:
{
  "overallScore": 95,
  "summary": "Brief summary of writing quality.",
  "issues": [
    {
      "id": "issue_1",
      "type": "grammar",
      "category": "agreement",
      "severity": "error",
      "original": "She go",
      "correction": "She goes",
      "explanation": "Subject 'She' requires third-person singular verb 'goes'.",
      "confidence": 0.98,
      "start": 0,
      "end": 6,
      "alternatives": ["She went"]
    }
  ],
  "stats": {
    "grammar": 95,
    "spelling": 98,
    "punctuation": 92,
    "clarity": 90,
    "readability": 94,
    "tone": 90
  }
}`

  const userPrompt = `Target English Variant: ${variant.toUpperCase()}
Document Domain/Genre: ${domain}
${context ? `Context: ${context}\n` : ''}
Text to Analyze:
"""
${chunkText}
"""`

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.1,
      response_format: { type: 'json_object' }
    })
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`Groq API Error (${response.status}): ${errText}`)
  }

  const groqRes = await response.json()
  const contentStr = groqRes.choices?.[0]?.message?.content
  if (!contentStr) throw new Error('Groq returned empty response body')

  const parsed = JSON.parse(contentStr)
  const rawIssues: any[] = Array.isArray(parsed.issues) ? parsed.issues : []
  const validatedIssues: Issue[] = []

  rawIssues.forEach((item, index) => {
    if (!item.original || typeof item.original !== 'string') return

    const rawOriginal = item.original
    const startHint = typeof item.start === 'number' ? item.start : -1

    // Use Smart Anchor Offset Alignment
    const occurrence = findBestOccurrence(chunkText, rawOriginal, startHint)
    if (!occurrence) return

    const localStart = occurrence.start
    const localEnd = occurrence.end
    const matchedOriginal = chunkText.substring(localStart, localEnd)

    const confidence = typeof item.confidence === 'number' ? Math.min(1.0, Math.max(0.0, item.confidence)) : 0.92
    if (confidence < 0.60) return

    const globalStart = chunkOffset + localStart
    const globalEnd = chunkOffset + localEnd

    // Global alignment double-check in fullText
    if (fullText.substring(globalStart, globalEnd) !== matchedOriginal) {
      const gOccurrence = findBestOccurrence(fullText, matchedOriginal, globalStart)
      if (gOccurrence) {
        validatedIssues.push({
          id: item.id || `issue_${index}_${gOccurrence.start}`,
          type: (['grammar', 'spelling', 'style', 'punctuation'].includes(item.type) ? item.type : 'grammar') as Issue['type'],
          category: (item.category || 'grammar') as IssueCategory,
          severity: (['error', 'warning', 'style'].includes(item.severity) ? item.severity : 'error') as Severity,
          original: matchedOriginal,
          correction: item.correction ?? '',
          explanation: item.explanation || `Suggested correction for "${matchedOriginal}".`,
          confidence,
          start: gOccurrence.start,
          end: gOccurrence.end,
          alternatives: Array.isArray(item.alternatives) ? item.alternatives : []
        })
        return
      }
    }

    validatedIssues.push({
      id: item.id || `issue_${index}_${globalStart}`,
      type: (['grammar', 'spelling', 'style', 'punctuation'].includes(item.type) ? item.type : 'grammar') as Issue['type'],
      category: (item.category || 'grammar') as IssueCategory,
      severity: (['error', 'warning', 'style'].includes(item.severity) ? item.severity : 'error') as Severity,
      original: matchedOriginal,
      correction: item.correction ?? '',
      explanation: item.explanation || `Suggested correction for "${matchedOriginal}".`,
      confidence,
      start: globalStart,
      end: globalEnd,
      alternatives: Array.isArray(item.alternatives) ? item.alternatives : []
    })
  })

  return {
    issues: validatedIssues,
    overallScore: typeof parsed.overallScore === 'number' ? parsed.overallScore : 95,
    summary: parsed.summary || '',
    stats: parsed.stats || { grammar: 95, spelling: 95, punctuation: 95, clarity: 95, readability: 95, tone: 95 }
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { text, variant = 'american', domain = 'general', context = '' } = body

    if (!text || typeof text !== 'string' || !text.trim()) {
      const emptyResult: AnalysisResult = {
        overallScore: 0,
        summary: 'No text provided.',
        issues: [],
        stats: { grammar: 0, spelling: 0, punctuation: 0, clarity: 0, readability: 0, tone: 0 }
      }
      return NextResponse.json(emptyResult)
    }

    const apiKey = process.env.GROQ_API_KEY || process.env.NEXT_PUBLIC_GROQ_API_KEY

    if (!apiKey) {
      console.error('GROQ_API_KEY is not set')
      return NextResponse.json({ error: 'Groq API Key is not configured on server' }, { status: 500 })
    }

    // Document Chunking Logic for long documents (> 2500 chars)
    const CHUNK_SIZE = 2500
    const chunks: { text: string; offset: number }[] = []

    if (text.length <= CHUNK_SIZE) {
      chunks.push({ text, offset: 0 })
    } else {
      let currentIdx = 0
      while (currentIdx < text.length) {
        let endIdx = Math.min(currentIdx + CHUNK_SIZE, text.length)
        if (endIdx < text.length) {
          const lastPara = text.lastIndexOf('\n', endIdx)
          if (lastPara > currentIdx + 1000) {
            endIdx = lastPara + 1
          } else {
            const lastPeriod = text.lastIndexOf('. ', endIdx)
            if (lastPeriod > currentIdx + 1000) {
              endIdx = lastPeriod + 2
            }
          }
        }
        chunks.push({ text: text.substring(currentIdx, endIdx), offset: currentIdx })
        currentIdx = endIdx
      }
    }

    const allIssues: Issue[] = []
    let totalScore = 0
    const summaries: string[] = []

    for (const chunk of chunks) {
      try {
        const chunkRes = await analyzeChunk(chunk.text, chunk.offset, text, apiKey, variant, domain, context)
        allIssues.push(...chunkRes.issues)
        totalScore += chunkRes.overallScore
        if (chunkRes.summary) summaries.push(chunkRes.summary)
      } catch (err: any) {
        console.error(`Chunk analysis error at offset ${chunk.offset}:`, err)
      }
    }

    // Deduplicate issues by position
    allIssues.sort((a, b) => a.start - b.start)
    const finalIssues: Issue[] = []
    for (const issue of allIssues) {
      if (!finalIssues.length || issue.start >= finalIssues[finalIssues.length - 1].end) {
        finalIssues.push(issue)
      }
    }

    const avgScore = chunks.length > 0 ? Math.round(totalScore / chunks.length) : 100
    const overallScore = finalIssues.length === 0 ? 100 : Math.min(100, Math.max(0, avgScore))

    const summaryText = finalIssues.length === 0
      ? 'Your document is clear, error-free, and well-structured.'
      : summaries.join(' ') || `Found ${finalIssues.length} suggestion(s) across your document.`

    const words = (text.match(/\b[\w'-]+\b/g) || []).length || 1
    const countCategory = (cat: string) => finalIssues.filter(i => i.category === cat || i.type === cat).length

    const grammarPen = Math.min(60, countCategory('grammar') * 12 + countCategory('agreement') * 10 + countCategory('tense') * 10)
    const spellingPen = Math.min(60, countCategory('spelling') * 15)
    const punctPen = Math.min(60, countCategory('punctuation') * 10 + countCategory('capitalization') * 8)
    const clarityPen = Math.min(60, countCategory('style') * 8 + countCategory('clarity') * 10 + countCategory('sentence_structure') * 10)

    const defaultStats = finalIssues.length === 0
      ? { grammar: 100, spelling: 100, punctuation: 100, clarity: 100, readability: 100, tone: 100 }
      : {
          grammar: Math.max(40, 100 - grammarPen),
          spelling: Math.max(40, 100 - spellingPen),
          punctuation: Math.max(40, 100 - punctPen),
          clarity: Math.max(40, 100 - clarityPen),
          readability: Math.max(40, Math.min(100, Math.round(100 - Math.min(30, (finalIssues.length / words) * 150)))),
          tone: Math.max(40, Math.min(100, Math.round(98 - Math.min(30, (countCategory('style') / words) * 100))))
        }

    const result: AnalysisResult = {
      overallScore,
      summary: summaryText,
      issues: finalIssues,
      stats: defaultStats
    }

    return NextResponse.json(result)
  } catch (err: any) {
    console.error('Analyze API Error:', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}
