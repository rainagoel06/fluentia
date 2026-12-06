import { NextResponse } from 'next/server'
import mammoth from 'mammoth'
import { PDFParse } from 'pdf-parse'

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    const filename = file.name || 'document'
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const ext = filename.split('.').pop()?.toLowerCase() || ''

    let extractedText = ''

    if (ext === 'docx') {
      const result = await mammoth.extractRawText({ buffer })
      extractedText = result.value || ''
    } else if (ext === 'pdf') {
      try {
        const parser = new PDFParse({ data: buffer })
        const data = await parser.getText()
        extractedText = data.text || ''
        await parser.destroy()
      } catch (pdfErr: any) {
        console.error('PDF parsing error:', pdfErr)
        return NextResponse.json(
          { error: 'Failed to extract text from PDF. The file may be password-protected or corrupted.' },
          { status: 422 }
        )
      }
    } else if (['txt', 'md', 'csv', 'json', 'rtf'].includes(ext)) {
      extractedText = buffer.toString('utf-8')
    } else {
      // Fallback text decoders
      extractedText = buffer.toString('utf-8')
    }

    const cleanText = extractedText.replace(/\r\n/g, '\n').trim()

    if (!cleanText) {
      return NextResponse.json(
        { error: 'No readable text found in document. If this is a scanned image PDF, please run OCR first.' },
        { status: 422 }
      )
    }

    return NextResponse.json({
      text: cleanText,
      filename: filename.replace(/\.[^/.]+$/, ''),
      wordCount: (cleanText.match(/\b[\w'-]+\b/g) || []).length
    })
  } catch (err: any) {
    console.error('Extract text API Error:', err)
    return NextResponse.json({ error: err.message || 'File processing failed' }, { status: 500 })
  }
}
