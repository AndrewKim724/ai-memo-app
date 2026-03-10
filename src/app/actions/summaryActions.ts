'use server'

import { generateMemoSummary, MemoSummaryInput } from '@/lib/server/gemini'

export async function summarizeMemoAction(input: MemoSummaryInput) {
  if (!input.title?.trim() || !input.content?.trim() || !input.category?.trim()) {
    throw new Error('제목, 내용, 카테고리는 필수입니다.')
  }

  if (input.content.trim().length < 10) {
    throw new Error('요약을 생성하기에 메모 내용이 너무 짧습니다.')
  }

  return generateMemoSummary(input)
}
