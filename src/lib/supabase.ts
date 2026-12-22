// Réglages publics de Supabase. La clé « publishable » peut être vue de tous :
// ce sont les règles de la base (RLS) qui protègent les données.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const configured = !!(SUPABASE_URL && SUPABASE_KEY);
