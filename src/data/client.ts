import { createClient } from '@supabase/supabase-js';
import { createLocalRepository } from './localRepository';
import { createSupabaseRepository } from './supabaseRepository';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** null = sin variables de entorno: modo demostración. */
export const supabase = url && key ? createClient(url, key) : null;
export const repository = supabase ? createSupabaseRepository(supabase) : createLocalRepository(localStorage);
