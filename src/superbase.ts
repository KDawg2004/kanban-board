import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qeoxjlhazigeinpujkkp.supabase.co'
const supabaseKey = 'sb_publishable_OWQaILxe1j-oMcFzoOpzMg_LK29Jiz5'

export const supabase = createClient(supabaseUrl, supabaseKey)