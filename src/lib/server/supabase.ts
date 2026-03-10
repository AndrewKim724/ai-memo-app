import 'server-only'

import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database'

let client: ReturnType<typeof createClient<Database>> | null = null

export function getSupabaseClient() {
  if (client) return client

  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error(
      'SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY 환경 변수가 설정되지 않았습니다.'
    )
  }

  client = createClient<Database>(url, key, {
    auth: { persistSession: false },
  })

  return client
}
