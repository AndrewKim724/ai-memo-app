'use client'

import { useCallback, useState } from 'react'
import { Memo } from '@/types/memo'
import { summarizeMemoAction } from '@/app/actions/summaryActions'

type SummaryTargetMemo = Pick<Memo, 'title' | 'content' | 'category' | 'tags'>

export const useMemoSummary = () => {
  const [summary, setSummary] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const resetSummary = useCallback(() => {
    setSummary(null)
    setError(null)
    setLoading(false)
  }, [])

  const summarizeMemo = useCallback(async (memo: SummaryTargetMemo) => {
    setLoading(true)
    setError(null)
    setSummary(null)

    try {
      const result = await summarizeMemoAction({
        title: memo.title,
        content: memo.content,
        category: memo.category,
        tags: memo.tags,
      })

      setSummary(result)
      return result
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : '메모 요약을 생성하지 못했습니다.'

      setError(message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    summary,
    loading,
    error,
    summarizeMemo,
    resetSummary,
  }
}
