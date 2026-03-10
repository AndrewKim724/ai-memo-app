'use client'

import { useState, useCallback, useMemo, useTransition } from 'react'
import { Memo, MemoFormData } from '@/types/memo'
import {
  createMemoAction,
  updateMemoAction,
  deleteMemoAction,
} from '@/app/actions/memoActions'
import MemoList from './MemoList'
import MemoForm from './MemoForm'
import MemoViewer from './MemoViewer'

interface MemoContainerProps {
  memos: Memo[]
}

export default function MemoContainer({ memos }: MemoContainerProps) {
  const [isPending, startTransition] = useTransition()

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingMemo, setEditingMemo] = useState<Memo | null>(null)
  const [viewingMemo, setViewingMemo] = useState<Memo | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const filteredMemos = useMemo(() => {
    let filtered = memos

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(memo => memo.category === selectedCategory)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        memo =>
          memo.title.toLowerCase().includes(query) ||
          memo.content.toLowerCase().includes(query) ||
          memo.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    return filtered
  }, [memos, selectedCategory, searchQuery])

  const stats = useMemo(() => {
    const categoryCounts = memos.reduce(
      (acc, memo) => {
        acc[memo.category] = (acc[memo.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return {
      total: memos.length,
      byCategory: categoryCounts,
      filtered: filteredMemos.length,
    }
  }, [memos, filteredMemos])

  const handleCreateMemo = useCallback(
    (formData: MemoFormData) => {
      setIsFormOpen(false)
      startTransition(async () => {
        await createMemoAction(formData)
      })
    },
    [startTransition]
  )

  const handleUpdateMemo = useCallback(
    (formData: MemoFormData) => {
      if (!editingMemo) return
      const id = editingMemo.id
      setEditingMemo(null)
      setIsFormOpen(false)
      startTransition(async () => {
        await updateMemoAction(id, formData)
      })
    },
    [editingMemo, startTransition]
  )

  const handleDeleteMemo = useCallback(
    (id: string) => {
      setViewingMemo(null)
      startTransition(async () => {
        await deleteMemoAction(id)
      })
    },
    [startTransition]
  )

  const handleEditMemo = useCallback((memo: Memo) => {
    setEditingMemo(memo)
    setIsFormOpen(true)
  }, [])

  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false)
    setEditingMemo(null)
  }, [])

  const searchMemos = useCallback((query: string) => {
    setSearchQuery(query)
  }, [])

  const filterByCategory = useCallback((category: string) => {
    setSelectedCategory(category)
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-gray-900">
                  📝 메모 앱
                </h1>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsFormOpen(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                새 메모
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <MemoList
          memos={filteredMemos}
          loading={isPending}
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          onSearchChange={searchMemos}
          onCategoryChange={filterByCategory}
          onEditMemo={handleEditMemo}
          onDeleteMemo={handleDeleteMemo}
          onViewMemo={memo => setViewingMemo(memo)}
          stats={stats}
        />
      </main>

      <MemoForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        onSubmit={editingMemo ? handleUpdateMemo : handleCreateMemo}
        editingMemo={editingMemo}
      />

      <MemoViewer
        memo={viewingMemo}
        isOpen={!!viewingMemo}
        onClose={() => setViewingMemo(null)}
        onEdit={m => {
          setViewingMemo(null)
          handleEditMemo(m)
        }}
        onDelete={id => {
          handleDeleteMemo(id)
        }}
      />
    </div>
  )
}
