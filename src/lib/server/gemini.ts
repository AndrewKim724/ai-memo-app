import 'server-only'

import { GoogleGenAI } from '@google/genai'

const GEMINI_MODEL = 'gemini-2.5-flash-lite'

export interface MemoSummaryInput {
  title: string
  content: string
  category: string
  tags: string[]
}

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING')
  }

  return new GoogleGenAI({ apiKey })
}

function buildSummaryPrompt({ title, content, category, tags }: MemoSummaryInput) {
  const safeTags = tags.length > 0 ? tags.join(', ') : '없음'

  return `
다음 메모를 한국어로 간결하게 요약해 주세요.

요구사항:
- 핵심 내용을 2~4문장으로 정리
- 중요한 할 일이나 결정 사항이 있으면 자연스럽게 포함
- 새로운 정보를 지어내지 말 것
- 응답은 순수 텍스트만 반환

제목: ${title}
카테고리: ${category}
태그: ${safeTags}

본문:
${content}
  `.trim()
}

export async function generateMemoSummary(input: MemoSummaryInput) {
  const ai = createGeminiClient()
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: buildSummaryPrompt(input),
    config: {
      temperature: 0.3,
      maxOutputTokens: 240,
    },
  })

  const summary = response.text?.trim()

  if (!summary) {
    throw new Error('GEMINI_EMPTY_SUMMARY')
  }

  return summary
}
