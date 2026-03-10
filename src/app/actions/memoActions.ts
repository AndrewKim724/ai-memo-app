'use server'

import { revalidatePath } from 'next/cache'
import { MemoFormData } from '@/types/memo'
import * as memoRepo from '@/lib/server/memos'

export async function createMemoAction(formData: MemoFormData) {
  const memo = await memoRepo.createMemo(formData)
  revalidatePath('/')
  return memo
}

export async function updateMemoAction(id: string, formData: MemoFormData) {
  const memo = await memoRepo.updateMemo(id, formData)
  revalidatePath('/')
  return memo
}

export async function deleteMemoAction(id: string) {
  await memoRepo.deleteMemo(id)
  revalidatePath('/')
}
