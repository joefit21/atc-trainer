import { createClient } from '@supabase/supabase-js'

// Server only. The signed-in user behind a request, or null.
export async function getUser(req) {
  const token = req.headers.get('authorization')?.replace('Bearer ', '').trim()
  if (!token) return null
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
  const { data: { user }, error } = await supabase.auth.getUser(token)
  return error ? null : user
}
