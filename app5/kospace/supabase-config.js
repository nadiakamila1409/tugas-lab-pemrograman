
const SUPABASE_URL = 'https://ISI DENGAN SUPABASE URL MILIKMU';
const SUPABASE_PUBLISHABLE_KEY = 'ISI DENGAN SUPABASE PUBLISHABLE KEY MILIKMU';

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

window.supabaseClient = supabaseClient;

console.log('KosSpace: Supabase client berhasil diinisialisasi.');
