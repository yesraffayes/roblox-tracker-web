import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Membuat jembatan koneksi ke database cloud kamu
export const supabase = createClient(supabaseUrl, supabaseAnonKey);