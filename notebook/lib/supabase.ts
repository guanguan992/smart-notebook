import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export function getLocalUserId(): string {
  if (typeof window === 'undefined') return ''
  let uid = localStorage.getItem('nb_user_id')
  if (!uid) {
    uid = crypto.randomUUID()
    localStorage.setItem('nb_user_id', uid)
  }
  return uid
}
