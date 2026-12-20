import { supabase } from '@/lib/supabase'

// The header that tells our server routes who is signed in.
export async function authHeader() {
  const { data: { session } } = await supabase.auth.getSession()
  return session ? { Authorization: `Bearer ${session.access_token}` } : {}
}
