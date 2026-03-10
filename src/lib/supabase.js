import { createClient } from '@supabase/supabase-js'

export const supabaseUrl = 'https://gekdrxwjjgwtphypxaqk.supabase.co'
export const supabaseAnonKey = 'sb_publishable_yRq5RMFc8uNxsqxpt0ubSg_j6anHLXY'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
