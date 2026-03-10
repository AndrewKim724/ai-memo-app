'use client'

import { useEffect } from 'react'
import dynamic from 'next/dynamic'
import { useMemoSummary } from '@/hooks/useMemoSummary'
import { Memo, MEMO_CATEGORIES } from '@/types/memo'

const MarkdownPreview = dynamic(
  () => import('@uiw/react-md-editor').then(mod => mod.default.Markdown),
  { ssr: false },
)

interface MemoViewerProps {
  memo: Memo | null
  isOpen: boolean
  onClose: () => void
  onEdit: (memo: Memo) => void
  onDelete: (id: string) => void
}

function formatDate(dateString: string) {
  const date = new Date(dateString)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getCategoryColor(category: string) {
  const colors = {
    personal: 'bg-blue-100 text-blue-800',
    work: 'bg-green-100 text-green-800',
    study: 'bg-purple-100 text-purple-800',
    idea: 'bg-yellow-100 text-yellow-800',
    other: 'bg-gray-100 text-gray-800',
  }
  return colors[category as keyof typeof colors] || colors.other
}

export default function MemoViewer({
  memo,
  isOpen,
  onClose,
  onEdit,
  onDelete,
}: MemoViewerProps) {
  const {
    summary,
    loading: summaryLoading,
    error: summaryError,
    summarizeMemo,
    resetSummary,
  } = useMemoSummary()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown)
      return () => window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  useEffect(() => {
    resetSummary()
  }, [memo?.id, isOpen, resetSummary])

  if (!isOpen || !memo) return null

  const handleDelete = () => {
    if (window.confirm('정말로 이 메모를 삭제하시겠습니까?')) {
      onDelete(memo.id)
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="memo-viewer-title"
      data-testid="memo-viewer"
    >
      <div
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6">
          {/* 헤더 */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1 pr-4">
              <h2
                id="memo-viewer-title"
                className="text-xl font-semibold text-gray-900 mb-2"
              >
                {memo.title}
              </h2>
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(memo.category)}`}
                >
                  {MEMO_CATEGORIES[memo.category as keyof typeof MEMO_CATEGORIES] ||
                    memo.category}
                </span>
                <span className="text-xs text-gray-500">
                  수정: {formatDate(memo.updatedAt)}
                </span>
                <span className="text-xs text-gray-400">
                  작성: {formatDate(memo.createdAt)}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="닫기"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* AI 요약 */}
          <section className="mb-6 rounded-lg border border-blue-100 bg-blue-50/60 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-900">AI 메모 요약</h3>
                <p className="mt-1 text-sm text-gray-600">
                  현재 메모 내용을 바탕으로 핵심만 빠르게 정리합니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void summarizeMemo(memo)}
                disabled={summaryLoading}
                className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
                data-testid="memo-summary-button"
              >
                {summaryLoading ? '요약 중...' : summary ? '다시 요약하기' : '요약하기'}
              </button>
            </div>

            {summaryLoading && (
              <p className="mt-3 text-sm text-blue-700" data-testid="memo-summary-loading">
                메모 요약을 생성하는 중입니다...
              </p>
            )}

            {summaryError && (
              <p className="mt-3 text-sm text-red-600" data-testid="memo-summary-error">
                {summaryError}
              </p>
            )}

            {summary && (
              <div
                className="mt-3 rounded-lg border border-blue-200 bg-white p-4"
                data-testid="memo-summary-result"
              >
                <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
                  {summary}
                </p>
              </div>
            )}
          </section>

          {/* 본문 (마크다운 렌더링) */}
          <div className="mb-6" data-color-mode="light">
            <MarkdownPreview
              source={memo.content}
              style={{ whiteSpace: 'pre-wrap' }}
            />
          </div>

          {/* 태그 */}
          {memo.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-6">
              {memo.tags.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* 액션 버튼 */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => onEdit(memo)}
              className="flex-1 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              aria-label="편집"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              편집
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="flex-1 px-4 py-2 border border-red-300 text-red-700 hover:bg-red-50 rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              aria-label="삭제"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              삭제
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
