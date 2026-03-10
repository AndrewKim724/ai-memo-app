import { getAllMemos } from '@/lib/server/memos'
import MemoContainer from '@/components/MemoContainer'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const memos = await getAllMemos()
  return <MemoContainer memos={memos} />
}
