import 'server-only'

import { Memo, MemoFormData } from '@/types/memo'
import { getSupabaseClient } from './supabase'

type MemoRow = {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

function toMemo(row: MemoRow): Memo {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    tags: row.tags ?? [],
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export async function getAllMemos(): Promise<Memo[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('memos')
    .select('*')
    .order('createdAt', { ascending: false })

  if (error) throw error
  return (data ?? []).map(toMemo)
}

export async function getMemoById(id: string): Promise<Memo | null> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('memos')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null
    throw error
  }
  return toMemo(data)
}

export async function createMemo(formData: MemoFormData): Promise<Memo> {
  const supabase = getSupabaseClient()
  const now = new Date().toISOString()

  const { data, error } = await supabase
    .from('memos')
    .insert({
      title: formData.title,
      content: formData.content,
      category: formData.category,
      tags: formData.tags,
      createdAt: now,
      updatedAt: now,
    })
    .select()
    .single()

  if (error) throw error
  return toMemo(data)
}

export async function updateMemo(
  id: string,
  formData: MemoFormData
): Promise<Memo> {
  const supabase = getSupabaseClient()

  const { data, error } = await supabase
    .from('memos')
    .update({
      title: formData.title,
      content: formData.content,
      category: formData.category,
      tags: formData.tags,
      updatedAt: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return toMemo(data)
}

export async function deleteMemo(id: string): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.from('memos').delete().eq('id', id)

  if (error) throw error
}
