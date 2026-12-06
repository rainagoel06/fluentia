import { NextResponse } from 'next/server'
import { EnglishVariant } from '@/lib/types'

export async function POST(req: Request) {
  try {
    const { text, goal = 'improve', variant = 'american', tone = 'professional' } = await req.json()

    if (!text || typeof text !== 'string' || !text.trim()) {
      return NextResponse.json({ rewritten: '' })
    }

    const apiKey = process.env.GROQ_API_KEY || process.env.NEXT_PUBLIC_GROQ_API_KEY

    if (!apiKey) {
      return NextResponse.json({ error: 'Groq API key not configured' }, { status: 500 })
    }

    let instruction = 'Enhance clarity, sentence structure, grammar, and natural flow while preserving original intent.'
    if (goal === 'concise') instruction = 'Make the text significantly more concise, crisp, and direct, cutting fluff without losing meaning.'
    if (goal === 'formal') instruction = 'Elevate the vocabulary and phrasing to be formal, professional, articulate, and suitable for executive communication.'
    if (goal === 'casual') instruction = 'Make the text friendly, warm, accessible, and conversational.'
    if (goal === 'academic') instruction = 'Use precise academic vocabulary, scholarly tone, rigorous structure, and objective stance.'
    if (goal === 'creative') instruction = 'Use vivid imagery, expressive phrasing, engaging rhythm, and captivating word choice.'

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `You are a master editor for Fluentia. ${instruction} Use ${variant.toUpperCase()} English conventions. Output ONLY the rewritten revised text. Do NOT wrap in quotes. Do NOT add meta commentary or introductions.`
          },
          {
            role: 'user',
            content: text
          }
        ],
        temperature: 0.3
      })
    })

    if (!response.ok) {
      const errText = await response.text()
      return NextResponse.json({ error: 'Groq API request failed', details: errText }, { status: response.status })
    }

    const data = await response.json()
    const rewritten = data.choices?.[0]?.message?.content?.trim() || text

    return NextResponse.json({ rewritten })
  } catch (err: any) {
    console.error('Rewrite API error:', err)
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 })
  }
}
