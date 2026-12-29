import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.QCLI_SUPABASE_URL || import.meta.env.SUPABASE_URL
const supabaseKey = import.meta.env.QCLI_SUPABASE_ANON_KEY || import.meta.env.SUPABASE_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey)

export const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseKey) : null
